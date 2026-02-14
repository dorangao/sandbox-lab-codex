"use client";

import { FormEvent, useEffect, useState } from "react";

type Note = {
  id: number;
  content: string;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function Page() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadNotes() {
    setError("");
    const resp = await fetch(`${API_URL}/notes`);
    if (!resp.ok) {
      setError("Failed to load notes");
      return;
    }
    const data = (await resp.json()) as Note[];
    setNotes(data);
  }

  useEffect(() => {
    void loadNotes();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    setError("");
    try {
      const resp = await fetch(`${API_URL}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim() }),
      });
      if (!resp.ok) {
        setError("Failed to add note");
        return;
      }
      setContent("");
      await loadNotes();
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Notes Demo</h1>
      <p>API: {API_URL}</p>

      <form onSubmit={onSubmit}>
        <input
          placeholder="Write a note"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add"}
        </button>
      </form>

      {error ? <p>{error}</p> : null}

      <ul>
        {notes.map((note) => (
          <li key={note.id}>{note.content}</li>
        ))}
      </ul>
    </main>
  );
}
