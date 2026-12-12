import "server-only";
import { Suspense } from "react";
import { connection } from "next/server";
import { parseSupportContact } from "@/src/core/support-contact";

async function RuntimeSupportContact() {
  await connection();
  const contact = parseSupportContact(process.env.SUPPORT_EMAIL);
  return contact
    ? <p data-support-contact="configured">For evaluation support, safety reports or privacy requests, email <a className="text-link" href={contact.href}>{contact.address}</a>. This is not an emergency or round-the-clock service.</p>
    : <p data-support-contact="unavailable">An operational support email is not configured. Ask the project owner for assistance; do not enter sensitive information. This is not an emergency service.</p>;
}

export function SupportContact() {
  return <Suspense fallback={<p role="status">Loading support contact…</p>}><RuntimeSupportContact /></Suspense>;
}
