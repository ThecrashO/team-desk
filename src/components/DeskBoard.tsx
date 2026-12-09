"use client";

import { FormEvent, useEffect, useState, useTransition } from "react";
import styles from "./DeskBoard.module.css";

type Kind = "work" | "study" | "note";
type Status = "open" | "done";

type Item = {
  id: number;
  kind: Kind;
  title: string;
  body: string;
  status: Status;
  author_name: string;
  created_at: string;
};

type Props = {
  viewerName: string;
};

const labels = {
  work: { en: "Work", my: "အလုပ်" },
  study: { en: "Study", my: "လေ့လာ" },
  note: { en: "Notes", my: "မှတ်စု" },
} as const;

export function DeskBoard({ viewerName }: Props) {
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState("");
  const [kind, setKind] = useState<Kind>("work");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pending, startTransition] = useTransition();

  async function load() {
    const res = await fetch("/api/items", { cache: "no-store" });
    if (!res.ok) {
      setError("Could not load the desk. Sign in with your Cursor team.");
      return;
    }
    const data = (await res.json()) as { items: Item[] };
    setItems(data.items);
    setError("");
  }

  useEffect(() => {
    startTransition(() => {
      void load();
    });
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle) return;
    const res = await fetch("/api/items", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, title: nextTitle, body: body.trim() }),
    });
    if (!res.ok) {
      setError("Could not add that item.");
      return;
    }
    setTitle("");
    setBody("");
    await load();
  }

  async function toggle(item: Item) {
    const res = await fetch(`/api/items/${item.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        status: item.status === "done" ? "open" : "done",
      }),
    });
    if (!res.ok) {
      setError("Could not update that item.");
      return;
    }
    await load();
  }

  async function remove(item: Item) {
    const res = await fetch(`/api/items/${item.id}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) {
      setError("Could not remove that item.");
      return;
    }
    await load();
  }

  const sections: Kind[] = ["work", "study", "note"];

  return (
    <div className={styles.board}>
      <p className={styles.who}>
        Signed in as <strong>{viewerName}</strong>
      </p>

      <form className={styles.composer} onSubmit={onSubmit}>
        <div className={styles.kindRow} role="group" aria-label="Item type">
          {sections.map((value) => (
            <button
              key={value}
              type="button"
              className={kind === value ? styles.kindActive : styles.kind}
              onClick={() => setKind(value)}
            >
              {labels[value].en}
              <span>{labels[value].my}</span>
            </button>
          ))}
        </div>
        <label className={styles.field}>
          <span>Title / ခေါင်းစဉ်</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={200}
            required
            placeholder="Ship the landing page / Prompt practice"
          />
        </label>
        <label className={styles.field}>
          <span>Details / အသေးစိတ်</span>
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            maxLength={4000}
            rows={3}
            placeholder="Optional notes for the team"
          />
        </label>
        <button className={styles.submit} type="submit" disabled={pending}>
          Add to desk
        </button>
      </form>

      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}

      <div className={styles.columns}>
        {sections.map((section) => {
          const list = items.filter((item) => item.kind === section);
          return (
            <section key={section} className={styles.column}>
              <header className={styles.columnHead}>
                <h2>
                  {labels[section].en}
                  <small>{labels[section].my}</small>
                </h2>
                <span>{list.length}</span>
              </header>
              <ul className={styles.list}>
                {list.length === 0 ? (
                  <li className={styles.empty}>Nothing here yet.</li>
                ) : (
                  list.map((item) => (
                    <li
                      key={item.id}
                      className={
                        item.status === "done" ? styles.done : styles.item
                      }
                    >
                      <button
                        type="button"
                        className={styles.check}
                        aria-pressed={item.status === "done"}
                        onClick={() => void toggle(item)}
                      >
                        {item.status === "done" ? "Done" : "Open"}
                      </button>
                      <div className={styles.copy}>
                        <h3>{item.title}</h3>
                        {item.body ? <p>{item.body}</p> : null}
                        <span>
                          {item.author_name || "Teammate"}
                        </span>
                      </div>
                      <button
                        type="button"
                        className={styles.remove}
                        onClick={() => void remove(item)}
                      >
                        Remove
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
