import { notFound } from "next/navigation";
import { chapters } from "@/src/modules/assessment";
import { AssessmentWorkspace } from "@/src/modules/assessment/components/assessment-workspace";
import { StoryAccess } from "@/src/modules/assessment/components/story-access";
import { Suspense } from "react";
async function ChapterContent({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params;
  if (!chapters.some(item => item.id === chapter)) notFound();
  return <StoryAccess><AssessmentWorkspace chapterId={chapter} /></StoryAccess>;
}
export default function ChapterPage(props: { params: Promise<{ chapter: string }> }) {
  return <Suspense fallback={<p className="p-6">Opening your chapter…</p>}><ChapterContent {...props} /></Suspense>;
}
