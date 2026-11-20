import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState, PageHeading, Panel } from "@/components/PortalParts";
import { trpc } from "@/lib/trpc";
import { ArrowRight, MessageSquare, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const categories = ["Website feedback", "Bug report", "Feature request", "Resource suggestion", "Content correction", "General feedback"] as const;
const statusClass = (status: string) => status.toLowerCase().replaceAll(" ", "-");

export default function FeedbackPage() {
  const feedback = trpc.portal.feedback.mine.useQuery();
  const utils = trpc.useUtils();
  const [category, setCategory] = useState<(typeof categories)[number]>("Website feedback");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(5);
  const submit = trpc.portal.feedback.submit.useMutation({ onSuccess: async () => { setSubject(""); setMessage(""); setRating(5); await utils.portal.feedback.mine.invalidate(); toast.success("Thank you. Your feedback was submitted."); }, onError: (error) => toast.error(error.message) });
  return <div className="page-stack">
    <PageHeading eyebrow="STUDENT FEEDBACK" title={<>Help us make this <em>better.</em></>} description="Share a bug, suggest a resource, or tell us what would improve your placement journey. Your submission is private to your account and the admin team." action={<div className="count-chip"><MessageSquare size={14} /> YOUR VOICE MATTERS</div>} />
    <div className="feedback-layout"><Panel title="Send a note" aside={<span className="panel-meta">STORED PRIVATELY</span>}><form className="feedback-form" onSubmit={(event) => { event.preventDefault(); if (subject.trim().length < 3 || message.trim().length < 10) { toast.error("Add a subject and at least 10 characters of detail."); return; } submit.mutate({ category, subject: subject.trim(), message: message.trim(), rating }); }}>
      <label>WHAT IS THIS ABOUT?<select value={category} onChange={(event) => setCategory(event.target.value as (typeof categories)[number])}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>SUBJECT<input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="A clear summary" minLength={3} maxLength={180} required /></label>
      <label>DETAILS<textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Tell us what happened or what you’d like to see…" minLength={10} maxLength={10000} rows={5} required /></label>
      <fieldset className="rating-field"><legend>HOW IS YOUR EXPERIENCE? <span>OPTIONAL</span></legend><div className="rating-buttons">{[1,2,3,4,5].map((item) => <button key={item} type="button" className={rating >= item ? "active" : ""} aria-label={`${item} out of 5 stars`} onClick={() => setRating(item)}><Star size={18} fill={rating >= item ? "currentColor" : "none"} /></button>)}<span>{rating} / 5</span></div></fieldset>
      <div className="form-footer"><span>Submissions are stored with your account.</span><Button className="button-primary" disabled={submit.isPending}>{submit.isPending ? "Submitting…" : "Submit feedback"}<ArrowRight size={14} /></Button></div>
    </form></Panel><Panel title="Your submissions" aside={<span className="panel-meta">STATUS UPDATES</span>}>
      {feedback.isLoading ? <LoadingState label="Loading feedback" /> : feedback.error ? <ErrorState message="Your feedback history could not be loaded." onRetry={() => feedback.refetch()} /> : !feedback.data?.length ? <EmptyState icon={MessageSquare} title="Nothing submitted yet" detail="Your feedback history and any replies will appear here." /> : <div className="feedback-history">{feedback.data.map((item) => <article className="feedback-history-card" key={item.id}><div className="feedback-history-head"><span className={`status-pill status-${statusClass(item.status)}`}>{item.status}</span><time>{new Date(item.createdAt).toLocaleDateString()}</time></div><small>{item.category}</small><strong>{item.subject}</strong><p>{item.message}</p>{item.adminReply && <div className="admin-reply"><b>TEAM RESPONSE</b><p>{item.adminReply}</p></div>}</article>)}</div>}
    </Panel></div>
  </div>;
}
