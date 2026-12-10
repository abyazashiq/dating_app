import { IdentityPage } from "@/src/modules/identity/components/identity-page";
import { Suspense } from "react";
export default function OnboardingPage() {
  return <Suspense fallback={<p role="status">Loading your private profile…</p>}><IdentityPage /></Suspense>;
}
