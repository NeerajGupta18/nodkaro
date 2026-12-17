import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { formatRupees } from "../lib/money";
import type { appRouter } from "./routers";

type Caller = ReturnType<typeof appRouter.createCaller>;
const json = (value: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] });

/** Read-only tools. They go through the same router as the website, so the same ownership rules apply. */
export function buildMcpServer(api: Caller) {
  const server = new McpServer({ name: "nodkaro", version: "1.0.0" });
  const readOnly = { readOnlyHint: true };

  server.registerTool("list_projects", { description: "List projects with their ids and contract amounts.", annotations: readOnly }, async () =>
    json((await api.project.list()).map((p) => ({ id: p.id, name: p.name, contract: formatRupees(p.contractPaise) }))),
  );

  server.registerTool("project_summary", {
    description: "Contract amount, approved extra work, revised total and every change for one project.",
    inputSchema: { projectId: z.string().uuid() }, annotations: readOnly,
  }, async ({ projectId }) => {
    const p = await api.project.get({ id: projectId });
    const changes = await api.change.list({ projectId });
    return json({
      name: p.name, contract: formatRupees(p.contractPaise), approvedExtra: formatRupees(p.approvedExtraPaise),
      revisedTotal: formatRupees(p.revisedTotalPaise),
      changes: changes.map((c) => ({ number: c.number, title: c.title, status: c.status })),
    });
  });

  server.registerTool("pending_approvals", { description: "Changes that are waiting for a client's decision.", annotations: readOnly }, async () => {
    const pending = [];
    for (const p of await api.project.list()) {
      for (const c of await api.change.list({ projectId: p.id })) {
        if (c.status === "sent") pending.push({ project: p.name, number: c.number, title: c.title, linkExpires: c.tokenExpiresAt });
      }
    }
    return json(pending);
  });

  return server;
}
