import { ConnectionSpace } from "@/src/modules/connections/components/connection-space";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <main className="max-w-4xl mx-auto p-6 space-y-6"><ConnectionSpace id={(await params).id} /></main>;
}
