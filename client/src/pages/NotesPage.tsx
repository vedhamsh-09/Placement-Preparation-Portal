import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState, PageHeading, Panel } from "@/components/PortalParts";
import { trpc } from "@/lib/trpc";
import { ArrowRight, FileText, Plus, Save, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function NotesPage() {
  const notes = trpc.portal.notes.list.useQuery();
  const utils = trpc.useUtils();
  const [activeId, setActiveId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const save = trpc.portal.notes.save.useMutation({ onSuccess: async () => { await utils.portal.notes.list.invalidate(); setActiveId(null); setTitle(""); setContent(""); toast.success("Note saved privately."); }, onError: (error) => toast.error(error.message) });
  const remove = trpc.portal.notes.remove.useMutation({ onSuccess: () => { void utils.portal.notes.list.invalidate(); toast.success("Note deleted."); }, onError: (error) => toast.error(error.message) });
  const edit = (note?: { id: number; title: string; content: string }) => { setActiveId(note?.id ?? -1); setTitle(note?.title ?? ""); setContent(note?.content ?? ""); };
  return <div className="page-stack">
    <PageHeading eyebrow="YOUR STUDY NOTES" title={<>Keep the good ideas <em>close.</em></>} description="Write down questions, interview stories, or reminders. Notes are private to your account." action={<Button className="button-primary" onClick={() => edit()}><Plus size={15} /> New note</Button>} />
    {activeId !== null && <Panel title={activeId === -1 ? "New note" : "Edit note"} className="note-editor-panel"><form className="note-editor" onSubmit={(event) => { event.preventDefault(); if (title.trim()) save.mutate({ ...(activeId > 0 ? { id: activeId } : {}), title: title.trim(), content }); }}><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Note title" required maxLength={180} /><textarea value={content} onChange={(event) => setContent(event.target.value)} placeholder="Capture the detail you want to remember…" maxLength={20000} rows={6} /><div className="note-editor-actions"><span>{content.length.toLocaleString()} / 20,000 characters</span><Button type="button" variant="ghost" onClick={() => setActiveId(null)}><X size={14} /> Cancel</Button><Button className="button-primary" disabled={save.isPending}><Save size={14} /> Save note</Button></div></form></Panel>}
    {notes.isLoading ? <LoadingState label="Loading your notes" /> : notes.error ? <ErrorState message="Your notes could not be loaded." onRetry={() => notes.refetch()} /> : !notes.data?.length ? <EmptyState icon={FileText} title="A clear page to begin" detail="Save study notes, reflections, and interview examples here. They stay attached to your account." action={<Button variant="outline" onClick={() => edit()}>Write your first note <ArrowRight size={14} /></Button>} /> : <div className="notes-grid">{notes.data.map((note) => <article className="note-card" key={note.id}><span className="note-date">UPDATED {new Date(note.updatedAt).toLocaleDateString()}</span><h2>{note.title}</h2><p>{note.content || "No extra details yet."}</p><div className="note-card-actions"><button onClick={() => edit(note)}>Edit note <ArrowRight size={13} /></button><button className="note-delete" onClick={() => { if (window.confirm("Delete this note? This cannot be undone.")) remove.mutate({ id: note.id }); }} aria-label={`Delete ${note.title}`}><Trash2 size={15} /></button></div></article>)}</div>}
  </div>;
}
