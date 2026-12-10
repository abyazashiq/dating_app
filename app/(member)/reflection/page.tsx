import { ReflectionWorkspace } from "@/src/modules/inference/components/reflection-workspace";
import { StoryAccess } from "@/src/modules/assessment/components/story-access";
import { Suspense } from "react";
export default function ReflectionPage() { return <Suspense fallback={<p className="p-6">Opening your private reflection…</p>}><StoryAccess><ReflectionWorkspace /></StoryAccess></Suspense>; }
