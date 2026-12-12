/** Public contact projection only; never return a configuration/environment object. */
export type SupportContact = { address: string; href: string };

export function parseSupportContact(value: string | undefined): SupportContact | null {
  if (!value || value.length > 254 || /[\r\n\0]/.test(value)) return null;
  const address = value.trim();
  // Deliberately support conventional mailboxes only. Reject URL/query/header
  // injection, quoted display names and encoded control characters.
  if (!/^[A-Za-z0-9][A-Za-z0-9._+-]*@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/.test(address)) return null;
  const [local, domain] = address.split("@");
  if (local.length > 64 || local.endsWith(".") || local.includes("..")) return null;
  if (domain.split(".").some(label => label.length > 63)) return null;
  return { address, href: `mailto:${encodeURIComponent(local)}@${domain}` };
}
