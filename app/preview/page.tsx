import type { Metadata } from "next";
import { getContent } from "@/lib/content/get";
import LandingClient from "../_landing/LandingClient";

export const dynamic = "force-dynamic";

// Draft content — must never be indexed alongside the live page.
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default async function PreviewPage() {
  const content = await getContent("draft");
  return <LandingClient content={content} previewMode={true} />;
}
