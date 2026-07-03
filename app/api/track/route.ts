import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Records a button click. Called via keepalive fetch from lib/track.ts so it
// survives the page navigation the click triggers. Service-role insert keeps
// the clicks table locked down (RLS denies clients) without a public policy.
export async function POST(req: Request) {
  const { label, visitor } = await req.json().catch(() => ({}));
  if (!label || typeof label !== "string") {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const supabase = createAdminClient();
  await supabase.from("clicks").insert({
    label: label.slice(0, 100),
    visitor: typeof visitor === "string" ? visitor.slice(0, 64) : null,
  });
  return NextResponse.json({ ok: true });
}
