import { IdentityPage } from "@/src/modules/identity/components/identity-page";
import { Suspense } from "react";
import { ProfileMediaEditor } from "@/src/modules/chat/media-ui";
export default function ProfilePage() {
  return <><Suspense fallback={<p role="status">Loading your private profile…</p>}><IdentityPage /></Suspense>
    <section className="max-w-3xl mx-auto p-6"><ProfileMediaEditor /></section></>;
}
