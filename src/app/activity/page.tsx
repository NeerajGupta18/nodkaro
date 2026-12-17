"use client";
import { Shell } from "@/components/shell";
import { PageHeader } from "@/components/ui/page-header";
import { Card, Empty, ErrorText, Loading } from "@/components/ui";
import { api, useLoad } from "@/lib/trpc";
import { formatDate } from "@/lib/utils";

function Activity() {
  const { data, error } = useLoad(() => api.activity.query());
  return (
    <>
      <PageHeader title="Activity" description="Everything that happened in your account, newest first." />
      <ErrorText>{error}</ErrorText>
      {!data ? !error && <Loading /> : data.length === 0 ? <Empty>Nothing has happened yet.</Empty> : (
        <Card className="divide-y divide-stone-100">
          {data.map((a) => (
            <div key={a.id} className="flex justify-between gap-3 py-2 text-sm">
              <span><span className="capitalize">{a.actor}</span>: {a.action.replace(".", " ")}{a.detail?.name ? ` (${a.detail.name})` : ""}</span>
              <span className="whitespace-nowrap text-stone-500">{formatDate(a.createdAt)}</span>
            </div>
          ))}
        </Card>
      )}
    </>
  );
}

export default function Page() { return <Shell><Activity /></Shell>; }
