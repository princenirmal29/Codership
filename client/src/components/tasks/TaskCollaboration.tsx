"use client";

import { useState, type FormEvent } from "react";
import type { Task } from "@/types/task";
import type { ReviewDecision, TaskCollaboration as Collaboration } from "@/types/task-collaboration";
import { taskCollaborationService as service } from "@/services/task-collaboration.service";
import { getApiErrorMessage } from "@/services/api-error";
import Button from "@/components/ui/Button";

const labels = { PENDING: "Awaiting review", APPROVED: "Approved", CHANGES_REQUESTED: "Changes requested" };
const field = "w-full rounded-md border border-gray-300 p-2 text-sm";
const date = (value: string) => new Date(value).toLocaleString();

export default function TaskCollaboration({ task, viewerId, canManage }: {
  task: Task;
  viewerId?: string;
  canManage: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<Collaboration | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [comment, setComment] = useState("");
  const [url, setUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [reviewId, setReviewId] = useState<string | null>(null);
  const [decision, setDecision] = useState<ReviewDecision>("APPROVED");
  const [feedback, setFeedback] = useState("");

  async function load() {
    setOpen(true);
    setBusy(true);
    setError("");
    try { setData(await service.list(task.id)); }
    catch (err) { setData(null); setError(getApiErrorMessage(err, "Unable to load task collaboration")); }
    finally { setBusy(false); }
  }

  async function save(event: FormEvent, operation: () => Promise<void>, clear: () => void) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await operation();
      clear();
      try { setData(await service.list(task.id)); }
      catch (err) {
        setData(null);
        setError(getApiErrorMessage(err, "Saved, but refresh failed. Reload collaboration."));
      }
    } catch (err) { setError(getApiErrorMessage(err, "Unable to save")); }
    finally { setBusy(false); }
  }

  const pending = data?.contributions.some(item => item.authorId === viewerId && item.status === "PENDING");
  const canSubmit = !!viewerId && task.assigneeId === viewerId;
  return <section className="mt-4 border-t border-gray-200 pt-3">
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => {
        if (open) { setOpen(false); setData(null); } else void load();
      }}>{open ? "Hide collaboration" : "Discussion & contributions"}</Button>
      {open && <Button type="button" size="sm" variant="outline" disabled={busy} onClick={load}>Refresh discussion</Button>}
    </div>
    {open && <>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {busy && <p className="mt-3 text-sm text-gray-500" role="status">Loading or saving...</p>}
      {data && <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <h3 className="font-semibold text-gray-900">Discussion</h3>
          <form onSubmit={e => void save(e, () => service.comment(task.id, comment), () => setComment(""))} className="space-y-2">
            <label className="block text-sm text-gray-700">Comment
              <textarea className={field} rows={3} value={comment} onChange={e => setComment(e.target.value)} required maxLength={2000} disabled={busy} />
            </label>
            <Button type="submit" size="sm" disabled={busy || !comment.trim()}>Post comment</Button>
          </form>
          {data.comments.length === 0 && <p className="text-sm text-gray-500">No comments yet.</p>}
          {data.moreComments && <p className="text-xs text-gray-500">Showing latest 100 comments.</p>}
          {data.comments.map(item => <article key={item.id} className="rounded-md bg-gray-50 p-3 text-sm">
            <p className="font-medium">{item.author?.fullName ?? "Deleted account"} <span className="font-normal text-gray-500">· {date(item.createdAt)}</span></p>
            <p className="mt-1 whitespace-pre-wrap break-words">{item.body}</p>
          </article>)}
        </div>
        <div className="min-w-0 space-y-3">
          <h3 className="font-semibold text-gray-900">Contribution reviews</h3>
          {canSubmit && (pending
            ? <p className="text-sm text-gray-600">Your contribution is awaiting review.</p>
            : <form className="space-y-2" onSubmit={e => void save(e, () => service.submit(task.id, url, summary), () => { setUrl(""); setSummary(""); })}>
              <label className="block text-sm text-gray-700">Contribution link (HTTPS)
                <input className={field} type="url" required maxLength={2048} placeholder="https://github.com/..." value={url} onChange={e => setUrl(e.target.value)} disabled={busy} />
              </label>
              <label className="block text-sm text-gray-700">What changed?
                <textarea className={field} rows={3} required maxLength={2000} value={summary} onChange={e => setSummary(e.target.value)} disabled={busy} />
              </label>
              <Button type="submit" size="sm" disabled={busy || !url.trim() || !summary.trim()}>Submit contribution</Button>
            </form>)}
          {!canSubmit && <p className="text-sm text-gray-500">The current assignee can submit work for review.</p>}
          {data.contributions.length === 0 && <p className="text-sm text-gray-500">No contributions yet.</p>}
          {data.moreContributions && <p className="text-xs text-gray-500">Showing up to 50 contributions, pending first.</p>}
          {data.contributions.map(item => <article key={item.id} className="space-y-2 rounded-md border border-gray-200 p-3 text-sm">
            <p className="font-medium">{item.author?.fullName ?? "Deleted account"} <span className="font-normal text-gray-500">· {date(item.createdAt)}</span></p>
            <p className="font-semibold">{labels[item.status]}</p>
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="block break-all text-blue-700 underline">{item.url}</a>
            <p className="whitespace-pre-wrap break-words">{item.summary}</p>
            {item.reviewedAt && <div className="rounded bg-gray-50 p-2">
              <p className="font-medium">Review by {item.reviewer?.fullName ?? "Deleted account"} · {date(item.reviewedAt)}</p>
              <p className="mt-1 whitespace-pre-wrap break-words">{item.feedback}</p>
            </div>}
            {canManage && item.authorId !== viewerId && item.status === "PENDING" && (reviewId === item.id ?
              <form className="space-y-2" onSubmit={e => void save(e, () => service.review(task.id, item.id, decision, feedback), () => { setReviewId(null); setFeedback(""); })}>
                <label className="block text-gray-700">Decision
                  <select aria-label="Decision" className={field} value={decision} disabled={busy} onChange={e => setDecision(e.target.value as ReviewDecision)}>
                    <option value="APPROVED">Approve</option><option value="CHANGES_REQUESTED">Request changes</option>
                  </select>
                </label>
                <label className="block text-gray-700">Review feedback
                  <textarea className={field} rows={3} required maxLength={2000} value={feedback} onChange={e => setFeedback(e.target.value)} disabled={busy} />
                </label>
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" size="sm" disabled={busy || !feedback.trim()}>Save review</Button>
                  <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => setReviewId(null)}>Cancel</Button>
                </div>
              </form> : <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => { setReviewId(item.id); setDecision("APPROVED"); setFeedback(""); }}>Review contribution</Button>)}
          </article>)}
        </div>
      </div>}
    </>}
  </section>;
}
