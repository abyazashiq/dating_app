import { requireActor } from "@/src/core/auth";
import { AppError } from "@/src/core/errors";
import { redirect } from "next/navigation";
import Link from "next/link";
import { connection } from "next/server";

export async function StoryAccess({ children }: { children: React.ReactNode }) {
  await connection();
  let error: string | null = null;
  try { await requireActor(); }
  catch (cause) {
    if (cause instanceof AppError && cause.status === 401) redirect("/login");
    error = cause instanceof AppError ? cause.message : "The evaluation backend is unavailable. No private story can be loaded.";
  }
  if (error) return <main className="mx-auto max-w-2xl px-5 py-16"><h1 className="font-serif text-3xl">Your story is unavailable</h1><p role="alert" className="mt-5">{error}</p><Link href="/login" className="mt-6 inline-block underline">Return to sign in</Link></main>;
  return children;
}
