import React, { useEffect, useState } from "react";
import { formatDate } from "../api";

export default function Comments({
  slug,
  load,
  create,
  heading = "Comments",
  idPrefix = "comment",
}) {
  const [comments, setComments] = useState([]);
  const [form, setForm] = useState({ author_name: "", author_email: "", body: "" });
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    load(slug)
      .then((data) => {
        if (active) setComments(data || []);
      })
      .catch(() => {
        if (active) setStatus({ ok: false, msg: "Could not load comments." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, load]);

  const submit = (e) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    create(slug, form)
      .then((comment) => {
        setComments((current) => [...current, comment]);
        setForm({ author_name: form.author_name, author_email: form.author_email, body: "" });
        setStatus({ ok: true, msg: "Comment posted. Thank you for contributing." });
      })
      .catch((err) => setStatus({ ok: false, msg: err.message }))
      .finally(() => setBusy(false));
  };

  return (
    <section className="mt-12 border-t border-zinc-200 pt-8" id="comments">
      <h2 className="text-lg font-extrabold uppercase tracking-wider text-gold-700">
        {heading} ({comments.length})
      </h2>

      {loading ? (
        <p className="mt-4 text-sm text-zinc-500">Loading comments...</p>
      ) : (
        <ul className="mt-5 space-y-4">
          {comments.map((c) => (
            <li key={c.id} className="border-l-4 border-gold bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="font-extrabold text-ink">{c.author_name}</span>
                <time className="text-xs text-zinc-500" dateTime={c.created_at}>
                  {formatDate(c.created_at)}
                </time>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-700">{c.body}</p>
            </li>
          ))}
          {comments.length === 0 && (
            <li className="border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500">
              No comments yet. Start the conversation.
            </li>
          )}
        </ul>
      )}

      <form onSubmit={submit} className="card mt-8 p-6 sm:p-8" noValidate>
        <h3 className="text-xl font-extrabold text-ink">Leave a Comment</h3>
        {status && (
          <p
            role="status"
            className={`mt-3 text-sm font-semibold ${status.ok ? "text-green-700" : "text-red-600"}`}
          >
            {status.msg}
          </p>
        )}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${idPrefix}-name`} className="label">Your Name</label>
            <input
              id={`${idPrefix}-name`}
              className="input"
              required
              value={form.author_name}
              onChange={(e) => setForm({ ...form, author_name: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-email`} className="label">Email (optional)</label>
            <input
              id={`${idPrefix}-email`}
              type="email"
              className="input"
              value={form.author_email}
              onChange={(e) => setForm({ ...form, author_email: e.target.value })}
            />
          </div>
        </div>
        <div className="mt-4">
          <label htmlFor={`${idPrefix}-body`} className="label">Comment</label>
          <textarea
            id={`${idPrefix}-body`}
            rows={4}
            className="input"
            required
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            placeholder="Share your thoughts respectfully."
          />
        </div>
        <button type="submit" disabled={busy} className="btn-primary mt-4">
          {busy ? "Posting..." : "Post Comment"}
        </button>
      </form>
    </section>
  );
}
