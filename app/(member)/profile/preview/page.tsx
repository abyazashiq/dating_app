import { PublicProfilePreview } from "@/src/modules/matching/components/profile-preview";
export default function ProfilePreviewPage() {
  return <main className="max-w-3xl mx-auto p-5 space-y-6">
    <h1 className="text-3xl">Preview your shared profile</h1>
    <PublicProfilePreview />
  </main>;
}
