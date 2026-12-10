import { DiscoveryView } from "@/src/modules/matching/components/discovery-view";
export default async function Page({ params }: { params: Promise<{ recommendationId: string }> }) {
  return <main className="max-w-3xl mx-auto p-6 space-y-6"><h1 className="text-4xl">Their story</h1><DiscoveryView selectedId={(await params).recommendationId} /></main>;
}
