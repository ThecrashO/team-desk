import { getIdentity } from "../../cursor/identity";
import { DeskBoard } from "../components/DeskBoard";
import { headers } from "next/headers";
import styles from "./page.module.css";

export default async function Home() {
  const headerList = await headers();
  const identity = await getIdentity(headerList);
  const viewerName =
    identity.verified
      ? identity.name || identity.email || "Teammate"
      : "";

  return (
    <div className={styles.shell}>
      <header className={styles.hero}>
        <h1 className={styles.brand}>
          Team Desk
          <span>အတူလုပ် · အတူလေ့လာ</span>
        </h1>
        <p className={styles.lead}>
          Shared work tasks, study topics, and notes for your Cursor team —
          one desk everyone can update.
        </p>
      </header>

      {identity.verified ? (
        <DeskBoard viewerName={viewerName} />
      ) : (
        <section className={styles.gate}>
          <h2>Sign in to join the desk</h2>
          <p>
            Publish this app with <strong>Team</strong> access so teammates can
            open it after Cursor sign-in.
          </p>
        </section>
      )}
    </div>
  );
}
