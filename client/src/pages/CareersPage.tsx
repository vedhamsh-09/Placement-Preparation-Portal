import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState, PageHeading, ProgressLine } from "@/components/PortalParts";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookmarkCheck, BriefcaseBusiness, Clock3, Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useLocation, useRoute } from "wouter";

const iconFor = (slug: string) => ({
  "full-stack": "✳", "ai-ml": "◈", "data-scientist": "⌁", "data-analyst": "▥", "cloud-engineer": "☁", devops: "⌘", cybersecurity: "◉", "software-engineer": "⌬", "mobile-app": "▯", frontend: "◧", backend: "◫", "data-engineer": "⟐", "ui-ux": "◌", "ar-vr": "⌖",
}[slug] ?? "✳");

export function CareersPage() {
  const [search, setSearch] = useState("");
  const result = trpc.portal.careers.list.useQuery({ search: search.trim() || undefined });
  const [, setLocation] = useLocation();
  return <div className="page-stack">
    <PageHeading eyebrow="BUILD YOUR CAREER" title={<>Discover your <em>direction.</em></>} description="Choose a path that interests you. Start with the foundations, then build evidence one phase at a time." action={<div className="count-chip">{result.data?.length ?? "—"} PATHS <span>·</span> EDITORIAL GUIDES</div>} />
    <div className="career-toolbar"><label className="filter-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search roles, skills, or topics" /></label><span>Explore the work behind the title.</span></div>
    {result.isLoading ? <LoadingState label="Loading career paths" /> : result.error ? <ErrorState message="Career paths could not be loaded." onRetry={() => result.refetch()} /> : !result.data?.length ? <EmptyState icon={Search} title="No paths match that search" detail="Try a role title or a broader skill." action={<Button variant="outline" onClick={() => setSearch("")}>Clear search</Button>} /> : <div className="career-grid">{result.data.map((career, index) => <button className={`career-card ${index === 0 ? "career-card-featured" : ""}`} key={career.id} onClick={() => setLocation(`/careers/${career.slug}`)}>
      <div className="career-card-top"><span className="career-glyph">{iconFor(career.slug)}</span><span className="roadmap-badge"><BookmarkCheck size={12} /> ROADMAP</span></div>
      <span className="career-card-index">PATH {String(index + 1).padStart(2, "0")}</span>
      <h2>{career.title}</h2><p>{career.description}</p>
      <div className="career-tags">{career.skills.slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}</div>
      <div className="career-card-bottom"><span><Clock3 size={13} /> {career.estimatedDuration}</span><span>{career.difficulty}</span><ArrowUpRight size={16} /></div>
    </button>)}</div>}
    <div className="content-note"><Sparkles size={15} /><span>Career guides are editorial learning roadmaps, not official hiring criteria or salary promises.</span></div>
  </div>;
}

export function CareerDetailPage() {
  const [, params] = useRoute("/careers/:slug");
  const slug = params?.slug ?? "";
  const detail = trpc.portal.careers.detail.useQuery({ slug });
  const setPhase = trpc.portal.careers.setPhase.useMutation({ onSuccess: () => detail.refetch(), onError: (error) => toast.error(error.message) });
  const [, setLocation] = useLocation();
  const [expanded, setExpanded] = useState<number | null>(null);
  const completed = useMemo(() => detail.data?.phases.filter((phase) => phase.completed).length ?? 0, [detail.data]);
  if (detail.isLoading) return <LoadingState label="Loading roadmap" />;
  if (detail.error) return <ErrorState message="This roadmap could not be loaded." onRetry={() => detail.refetch()} />;
  if (!detail.data) return <EmptyState icon={BriefcaseBusiness} title="This career path is not available" detail="It may have been unpublished. Return to the career library to choose another path." action={<Button variant="outline" onClick={() => setLocation("/careers")}>All career paths <ArrowRight size={14} /></Button>} />;
  const { career, phases } = detail.data;
  const percent = phases.length ? Math.round(completed / phases.length * 100) : 0;
  return <div className="page-stack">
    <button className="back-link" onClick={() => setLocation("/careers")}><ArrowLeft size={15} /> All career paths</button>
    <div className="roadmap-hero"><div className="roadmap-hero-content"><div className="section-kicker">CAREER ROADMAP · {career.difficulty.toUpperCase()}</div><span className="roadmap-hero-glyph">{iconFor(career.slug)}</span><h1>{career.title}<br /><em>starts here.</em></h1><p>{career.description}</p><div className="career-hero-meta"><span><Clock3 size={14} /> {career.estimatedDuration}</span><span>{career.demand}</span></div></div><aside className="roadmap-progress-card"><span className="panel-meta">YOUR PROGRESS</span><strong>{percent}<small>%</small></strong><ProgressLine value={percent} /><span>{completed} of {phases.length} phases marked complete</span><p>Progress is saved to your account and can be changed at any time.</p></aside></div>
    <div className="section-divider"><span>THE LEARNING SEQUENCE</span><i /></div>
    <div className="roadmap-phases">{phases.map((phase, index) => <article className={`roadmap-phase ${phase.completed ? "phase-complete" : ""}`} key={phase.id}>
      <div className="phase-rail"><span>{String(index + 1).padStart(2, "0")}</span><i /></div>
      <div className="phase-body"><button className="phase-heading" onClick={() => setExpanded(expanded === phase.id ? null : phase.id)}><span><small>PHASE {String(index + 1).padStart(2, "0")}</small><strong>{phase.title}</strong></span><span className={`phase-status ${phase.completed ? "complete" : ""}`}>{phase.completed ? "COMPLETED" : "OPEN"}<span>{expanded === phase.id ? "−" : "+"}</span></span></button>
        <p className="phase-summary">{phase.summary}</p>
        <div className="phase-topic-row">{phase.topics.slice(0, 4).map((topic) => <span key={topic}>{topic}</span>)}{phase.topics.length > 4 && <span>+{phase.topics.length - 4} more</span>}</div>
        {expanded === phase.id && <div className="phase-expanded"><div className="phase-expanded-copy"><strong>Focus topics</strong><p>Work through these foundations in order. Use the resource library to find learning material; your checkmark records that you consider this phase complete.</p></div><ul>{phase.topics.map((topic) => <li key={topic}><i />{topic}</li>)}</ul><div className="phase-expanded-actions"><Button className={phase.completed ? "button-soft" : "button-primary"} disabled={setPhase.isPending} onClick={() => setPhase.mutate({ phaseId: phase.id, completed: !phase.completed })}>{phase.completed ? "Mark as in progress" : "Mark phase complete"}<ArrowRight size={14} /></Button><Button variant="ghost" onClick={() => setLocation("/resources")}>Find resources <ArrowUpRight size={14} /></Button></div></div>}
      </div>
    </article>)}</div>
  </div>;
}
