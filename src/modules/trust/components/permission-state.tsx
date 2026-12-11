import Link from "next/link";
import { AppError } from "@/src/core/errors";
import styles from "./panel.module.css";
export function PermissionState({ error }: { error: unknown }) {
  const message = error instanceof AppError ? error.message : "This service could not be loaded. Try again later.";
  return <main className={styles.page}><p className={styles.eyebrow}>Private area</p><h1 className={styles.title}>Access unavailable.</h1>
    <p role="alert" className={styles.status}>{message}</p><nav className={styles.nav}><Link href="/login">Sign in</Link><Link href="/privacy-rights">Privacy rights (including suspended accounts)</Link><Link href="/settings">Settings</Link><Link href="/safety">Safety & support</Link></nav></main>;
}
