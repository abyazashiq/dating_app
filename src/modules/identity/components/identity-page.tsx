import Link from "next/link";
import { getMyIdentity } from "../service";
import { AppError } from "@/src/core/errors";
import { ProfileEditor } from "./profile-editor";
import { LogoutButton } from "@/components/logout-button";
import { connection } from "next/server";
export async function IdentityPage() {
  await connection();
  let snapshot;
  try { snapshot = await getMyIdentity(); }
  catch (error) {
    return <main className="mx-auto max-w-xl space-y-4 px-5 py-12"><h1 className="font-serif text-3xl">Your private profile</h1><p role="alert">{error instanceof AppError ? error.message : "Your profile could not be loaded. Please retry."}</p><Link className="underline" href="/auth/login">Sign in</Link></main>;
  }
  return <main className="mx-auto max-w-3xl space-y-8 px-5 py-12"><ProfileEditor snapshot={snapshot} /><LogoutButton /></main>;
}
