import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState, PageHeading, Panel } from "@/components/PortalParts";
import { trpc } from "@/lib/trpc";
import { ArrowRight, BookOpen, BriefcaseBusiness, GraduationCap, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation } from "wouter";

export default function SearchPage() {
  const [location, setLocation] = useLocation();
  const initial = useMemo(() => new URLSearchParams(location.split("?")[1] ?? "").get("q") ?? "", []);
  const [term, setTerm] = useState(initial);
  const activeTerm = new URLSearchParams(location.split("?")[1] ?? "").get("q") ?? "";
  const query = trpc.portal.search.useQuery({ term: activeTerm || "_" }, { enabled: activeTerm.trim().length > 0 });
  const total = (query.data?.careers.length ?? 0) + (query.data?.resources.length ?? 0) + (query.data?.courses.length ?? 0);
  return <div className="page-stack">
    <PageHeading eyebrow="GLOBAL SEARCH" title={<>Find your next <em>step.</em></>} description="Search published career roadmaps, courses and learning resources." />
    <form className="search-page-form" onSubmit={(event) => { event.preventDefault(); if (term.trim()) setLocation(`/search?q=${encodeURIComponent(term.trim())}`); }}><Search size={18} /><input value={term} onChange={(event) => setTerm(event.target.value)} autoFocus placeholder="Try Python, SQL, or data analyst" /><Button className="button-primary">Search</Button></form>
    {!activeTerm ? <EmptyState icon={Search} title="What are you looking for?" detail="Search titles, skills, course domains and descriptions across published career guides, courses and resources." /> : query.isLoading ? <LoadingState label="Searching published content" /> : query.error ? <ErrorState message="Search could not be completed." onRetry={() => query.refetch()} /> : total === 0 ? <EmptyState icon={Search} title={`No matches for “${activeTerm}”`} detail="Try another role title or skill. Search only includes content that is currently published." action={<Button variant="outline" onClick={() => { setTerm(""); setLocation("/search"); }}>Clear search</Button>} /> : <div className="search-results-grid search-results-grid-3">
      <Panel title="Career paths" aside={<span className="panel-meta">{query.data!.careers.length} RESULTS</span>}>{query.data!.careers.length ? <div className="search-result-list">{query.data!.careers.map((item) => <button key={item.slug} onClick={() => setLocation(`/careers/${item.slug}`)}><span className="search-result-icon"><BriefcaseBusiness size={15} /></span><span><strong>{item.title}</strong><small>{item.description}</small></span><ArrowRight size={14} /></button>)}</div> : <p className="muted-copy">No career paths matched.</p>}</Panel>
      <Panel title="Courses" aside={<span className="panel-meta">{query.data!.courses.length} RESULTS</span>}>{query.data!.courses.length ? <div className="search-result-list">{query.data!.courses.map((item) => <button key={item.slug} onClick={() => setLocation("/courses")}><span className="search-result-icon"><GraduationCap size={15} /></span><span><strong>{item.title}</strong><small>{item.domain} · {item.description}</small></span><ArrowRight size={14} /></button>)}</div> : <p className="muted-copy">No courses matched.</p>}</Panel>
      <Panel title="Learning resources" aside={<span className="panel-meta">{query.data!.resources.length} RESULTS</span>}>{query.data!.resources.length ? <div className="search-result-list">{query.data!.resources.map((item) => <button key={item.id} onClick={() => setLocation("/resources")}><span className="search-result-icon"><BookOpen size={15} /></span><span><strong>{item.title}</strong><small>{item.skill} · {item.description}</small></span><ArrowRight size={14} /></button>)}</div> : <p className="muted-copy">No resources matched.</p>}</Panel>
    </div>}
  </div>;
}
