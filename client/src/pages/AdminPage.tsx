import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState, MetricCard, PageHeading, Panel } from "@/components/PortalParts";
import { trpc } from "@/lib/trpc";
import { BookOpen, MessageSquare, Plus, ShieldCheck, Users, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type FeedbackStatus = "Submitted" | "Under Review" | "In Progress" | "Resolved";
type AdminFeedbackRecord = {
  feedback: { id: number; subject: string; category: string; message: string; status: FeedbackStatus; adminReply: string | null; createdAt: Date };
  studentName: string | null;
  studentEmail: string | null;
};

const freshResourceForm = () => ({ title: "", description: "", category: "Engineering", careerSlug: "general", skill: "", difficulty: "Beginner", resourceType: "Documentation", url: "", estimatedMinutes: "30", isFree: true, recommended: false, tags: "" });

export default function AdminPage() {
  const overview = trpc.portal.admin.overview.useQuery();
  const feedback = trpc.portal.admin.feedback.useQuery();
  const resources = trpc.portal.admin.resources.useQuery();
  const utils = trpc.useUtils();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(freshResourceForm);
  const refreshResources = () => Promise.all([utils.portal.admin.resources.invalidate(), utils.portal.resources.list.invalidate(), utils.portal.admin.overview.invalidate()]);
  const add = trpc.portal.admin.createResource.useMutation({ onSuccess: async () => { setShowForm(false); setForm(freshResourceForm()); await refreshResources(); toast.success("Resource saved as a draft. Publish it after review."); }, onError: (error) => toast.error(error.message) });
  const edit = trpc.portal.admin.updateResource.useMutation({ onSuccess: async () => { setShowForm(false); setEditingId(null); setForm(freshResourceForm()); await refreshResources(); toast.success("Resource changes saved."); }, onError: (error) => toast.error(error.message) });
  const publish = trpc.portal.admin.publishResource.useMutation({ onSuccess: () => { void refreshResources(); }, onError: (error) => toast.error(error.message) });
  const removeResource = trpc.portal.admin.deleteResource.useMutation({ onSuccess: async () => { await refreshResources(); toast.success("Resource deleted."); }, onError: (error) => toast.error(error.message) });
  const updateFeedback = trpc.portal.admin.updateFeedback.useMutation({ onSuccess: () => { void utils.portal.admin.feedback.invalidate(); toast.success("Feedback updated."); }, onError: (error) => toast.error(error.message) });
  const deleteFeedback = trpc.portal.admin.deleteFeedback.useMutation({ onSuccess: () => { void Promise.all([utils.portal.admin.feedback.invalidate(), utils.portal.admin.overview.invalidate()]); toast.success("Feedback deleted."); }, onError: (error) => toast.error(error.message) });
  if (overview.isLoading) return <LoadingState label="Loading admin studio" />;
  if (overview.error) return <div className="page-stack"><PageHeading eyebrow="ADMINISTRATION" title={<>Content <em>studio.</em></>} description="Manage editorial content and respond to student feedback." /><ErrorState message="Admin access is required for this workspace. Ask the project owner to grant the admin role." onRetry={() => overview.refetch()} /></div>;
  const counts = overview.data!;
  return <div className="page-stack">
    <PageHeading eyebrow="ADMINISTRATION · ROLE PROTECTED" title={<>Content <em>studio.</em></>} description="Manage learning resources and respond to student feedback. Every admin operation is checked server-side." action={<span className="admin-verified"><ShieldCheck size={15} /> ADMIN SESSION</span>} />
    <div className="metric-grid admin-metrics"><MetricCard label="REGISTERED ACCOUNTS" value={counts.students} detail="Student and admin identities" icon={Users} /><MetricCard label="CAREER PATHS" value={counts.careers} detail="Published editorial roadmaps" icon={BookOpen} accent="violet" /><MetricCard label="LEARNING RESOURCES" value={counts.resources} detail="All published and unpublished" icon={BookOpen} accent="blue" /><MetricCard label="FEEDBACK RECEIVED" value={counts.feedback} detail={`${counts.questions} practice questions in the library`} icon={MessageSquare} accent="green" /></div>
    <Panel title="Learning resources" aside={<Button className="button-primary button-compact" onClick={() => { setShowForm((visible) => !visible); setEditingId(null); setForm(freshResourceForm()); }}>{showForm ? <X size={14} /> : <Plus size={14} />}{showForm ? "Close" : "Add resource"}</Button>}>
      {showForm && <form className="admin-resource-form" onSubmit={(event) => {
        event.preventDefault();
        const time = Number(form.estimatedMinutes);
        if (!Number.isInteger(time) || time < 1 || time > 10000) { toast.error("Enter an estimated time between 1 and 10,000 minutes."); return; }
        const payload = { ...form, estimatedMinutes: time, tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean) };
        if (editingId) edit.mutate({ ...payload, id: editingId }); else add.mutate(payload);
      }}>
        <div className="form-grid">
          <label>Title<input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} maxLength={220} /></label>
          <label>Skill<input required value={form.skill} onChange={(event) => setForm({ ...form, skill: event.target.value })} maxLength={120} /></label>
          <label>Resource URL<input type="url" required value={form.url} onChange={(event) => setForm({ ...form, url: event.target.value })} placeholder="https://…" /></label>
          <label>Career slug<input value={form.careerSlug} onChange={(event) => setForm({ ...form, careerSlug: event.target.value })} maxLength={100} /></label>
          <label>Category<input required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} maxLength={100} /></label>
          <label>Type<select value={form.resourceType} onChange={(event) => setForm({ ...form, resourceType: event.target.value })}>{["Documentation", "Course", "Practice platform", "Book", "Website", "Project", "Video", "PDF"].map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Difficulty<select value={form.difficulty} onChange={(event) => setForm({ ...form, difficulty: event.target.value })}>{["Beginner", "Intermediate", "Advanced"].map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Estimated minutes<input type="number" min="1" max="10000" value={form.estimatedMinutes} onChange={(event) => setForm({ ...form, estimatedMinutes: event.target.value })} /></label>
          <label className="wide-field">Description<textarea required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={3} maxLength={10000} /></label>
          <label>Tags (comma-separated)<input value={form.tags} onChange={(event) => setForm({ ...form, tags: event.target.value })} placeholder="react, frontend, docs" /></label>
          <label className="admin-check"><input type="checkbox" checked={form.isFree} onChange={(event) => setForm({ ...form, isFree: event.target.checked })} /> Free resource</label>
          <label className="admin-check"><input type="checkbox" checked={form.recommended} onChange={(event) => setForm({ ...form, recommended: event.target.checked })} /> Recommend to students</label>
        </div>
        <p className="admin-form-note">New entries are saved as unpublished drafts. Review the URL and details before publishing.</p>
        <Button className="button-primary" disabled={add.isPending || edit.isPending}>{add.isPending || edit.isPending ? "Saving…" : editingId ? "Save resource changes" : "Save as draft"}</Button>
      </form>}
      {resources.isLoading ? <LoadingState label="Loading resource records" /> : resources.error ? <ErrorState message="Resource records could not be loaded." onRetry={() => resources.refetch()} /> : !resources.data?.length ? <EmptyState icon={BookOpen} title="No resources yet" detail="Add the first resource above. New entries remain drafts until reviewed and published." /> : <div className="admin-resource-list">{resources.data.map((resource) => <div className="admin-resource-row" key={resource.id}><span><strong>{resource.title}</strong><small>{resource.skill} · {resource.resourceType} · {resource.published ? "Published" : "Draft"}</small></span><div className="admin-resource-actions"><button className="admin-toggle" onClick={() => { setEditingId(resource.id); setShowForm(true); setForm({ title: resource.title, description: resource.description, category: resource.category, careerSlug: resource.careerSlug, skill: resource.skill, difficulty: resource.difficulty, resourceType: resource.resourceType, url: resource.url, estimatedMinutes: String(resource.estimatedMinutes), isFree: resource.isFree, recommended: resource.recommended, tags: resource.tags.join(", ") }); }}>Edit</button><button className="admin-toggle" disabled={publish.isPending} onClick={() => publish.mutate({ id: resource.id, published: !resource.published })}>{resource.published ? "Unpublish" : "Publish"}</button><button className="admin-toggle danger" disabled={removeResource.isPending} onClick={() => { if (window.confirm(`Delete “${resource.title}”? This also removes student bookmarks and completion records for this resource.`)) removeResource.mutate({ id: resource.id }); }}>Delete</button></div></div>)}</div>}
    </Panel>
    <Panel title="Student feedback" aside={<span className="panel-meta">REVIEW · RESPOND · RESOLVE</span>}>
      {feedback.isLoading ? <LoadingState label="Loading feedback" /> : feedback.error ? <ErrorState message="Feedback records could not be loaded." onRetry={() => feedback.refetch()} /> : !feedback.data?.length ? <EmptyState icon={MessageSquare} title="No feedback submitted" detail="Student feedback will appear here when it is received." /> : <div className="admin-feedback-list">{feedback.data.map(({ feedback: item, studentName, studentEmail }) => <AdminFeedbackCard key={item.id} item={item} studentName={studentName ?? "Student"} studentEmail={studentEmail ?? ""} saving={updateFeedback.isPending} deleting={deleteFeedback.isPending} onSave={(status, reply) => updateFeedback.mutate({ id: item.id, status, reply })} onDelete={() => { if (window.confirm(`Delete feedback “${item.subject}”? This cannot be undone.`)) deleteFeedback.mutate({ id: item.id }); }} />)}</div>}
    </Panel>
  </div>;
}

function AdminFeedbackCard({ item, studentName, studentEmail, saving, deleting, onSave, onDelete }: { item: AdminFeedbackRecord["feedback"]; studentName: string; studentEmail: string; saving: boolean; deleting: boolean; onSave: (status: FeedbackStatus, reply: string) => void; onDelete: () => void }) {
  const [status, setStatus] = useState(item.status);
  const [reply, setReply] = useState(item.adminReply ?? "");
  return <article className="admin-feedback-card"><div className="admin-feedback-meta"><span><strong>{item.subject}</strong><small>{studentName}{studentEmail ? ` · ${studentEmail}` : ""} · {item.category} · {new Date(item.createdAt).toLocaleDateString()}</small></span><span className={`status-pill status-${item.status.toLowerCase().replaceAll(" ", "-")}`}>{item.status}</span></div><p>{item.message}</p><label>ADMIN RESPONSE<textarea value={reply} onChange={(event) => setReply(event.target.value)} maxLength={10000} rows={3} placeholder="Reply to the student…" /></label><div className="admin-feedback-actions"><select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>{["Submitted", "Under Review", "In Progress", "Resolved"].map((value) => <option key={value}>{value}</option>)}</select><Button variant="outline" size="sm" disabled={saving} onClick={() => onSave(status, reply)}>{saving ? "Saving…" : "Save response"}</Button><Button variant="outline" size="sm" disabled={deleting} onClick={onDelete}>{deleting ? "Deleting…" : "Delete spam"}</Button></div></article>;
}
