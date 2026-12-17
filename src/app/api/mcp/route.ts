import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { apiKey } from "@/server/db/schema";
import { buildMcpServer } from "@/server/mcp";
import { appRouter } from "@/server/routers";
import { hashToken } from "@/server/token";

export async function POST(req: Request) {
  const key = req.headers.get("authorization")?.match(/^Bearer (nk_[\w-]+)$/)?.[1];
  const [found] = key ? await db.select().from(apiKey).where(eq(apiKey.keyHash, hashToken(key))) : [];
  if (!found) return Response.json({ error: "Invalid API key" }, { status: 401 });

  // Stateless: a fresh server per request suits serverless hosting.
  const server = buildMcpServer(appRouter.createCaller({ db, userId: found.ownerId }));
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  return transport.handleRequest(req);
}
