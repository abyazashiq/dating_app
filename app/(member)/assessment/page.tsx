import { AssessmentWorkspace } from "@/src/modules/assessment/components/assessment-workspace";
import { StoryAccess } from "@/src/modules/assessment/components/story-access";
import { Suspense } from "react";
export default function AssessmentPage() { return <Suspense fallback={<p className="p-6">Opening your private story…</p>}><StoryAccess><AssessmentWorkspace /></StoryAccess></Suspense>; }
