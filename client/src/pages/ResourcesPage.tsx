import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState, PageHeading } from "@/components/PortalParts";
import { trpc } from "@/lib/trpc";
import { ArrowUpRight, Bookmark, BookmarkCheck, BookOpen, Check, Clock3, ExternalLink, Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function ResourcesPage() {
  const [search, setSearch] = useState("");
  const [career, setCareer] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [type, setType] = useState("");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const resources = trpc.portal.resources.list.useQuery({ search: search.trim() || undefined, career: career || undefined, difficulty: difficulty || undefined, type: type || undefined, bookmarkedOnly });
  const careerList = trpc.portal.careers.list.useQuery();
  const utils = trpc.useUtils();
  const bookmark = trpc.portal.resources.toggleBookmark.useMutation({ onSuccess: () => utils.portal.resources.list.invalidate(), onError: (error) => toast.error(error.message) });
  const complete = trpc.portal.resources.toggleCompleted.useMutation({ onSuccess: () => { utils.portal.resources.list.invalidate(); utils.portal.overview.invalidate(); }, onError: (error) => toast.error(error.message) });
  const clear = () => { setSearch(""); setCareer(""); setDifficulty(""); setType(""); setBookmarkedOnly(false); };
  return <div className="page-stack">
    <PageHeading eyebrow="LEARN WITH INTENTION" title={<>A library for your <em>next skill.</em></>} description="Find a starting point, save what matters, and mark resources complete as you work through them." action={<div className="count-chip"><BookOpen size={13} /> {resources.data?.length ?? "—"} RESOURCES</div>} />
    <div className="resource-toolbar"><label className="filter-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search skills, titles, and topics" /></label><select aria-label="Filter by career" value={career} onChange={(event) => setCareer(event.target.value)}><option value="">All career paths</option>{careerList.data?.map((item) => <option key={item.id} value={item.slug}>{item.title}</option>)}</select><select aria-label="Filter by difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="">Any difficulty</option><option>Beginner</option><option>Beginner friendly</option><option>Easy</option><option>Intermediate</option><option>Medium</option><option>Advanced</option></select><select aria-label="Filter by resource type" value={type} onChange={(event) => setType(event.target.value)}><option value="">Any type</option>{["Documentation", "Course", "Practice platform", "Book", "Website", "Project", "Video", "PDF"].map((item) => <option key={item}>{item}</option>)}</select><Button className={`bookmark-filter ${bookmarkedOnly ? "selected" : ""}`} variant="outline" onClick={() => setBookmarkedOnly((value) => !value)}><BookmarkCheck size={15} /> Saved</Button></div>
    <div className="resource-count-row"><span><SlidersHorizontal size={14} /> Curated learning material</span><span>Editorial resources · External links open in a new tab</span></div>
    {resources.isLoading ? <LoadingState label="Loading resources" /> : resources.error ? <ErrorState message="Resources could not be loaded." onRetry={() => resources.refetch()} /> : !resources.data?.length ? <EmptyState icon={Search} title={bookmarkedOnly ? "Nothing saved yet" : "No resources match those filters"} detail={bookmarkedOnly ? "Bookmark a resource to build your own learning list." : "Try a broader search or clear one of the filters."} action={<Button variant="outline" onClick={clear}>Clear filters</Button>} /> : <div className="resource-grid">{resources.data.map((item) => <article className={`resource-card ${item.completed ? "resource-complete" : ""}`} key={item.id}>
      <div className="resource-card-head"><span className="resource-type-chip">{item.resourceType}</span><button className={`bookmark-button ${item.bookmarked ? "saved" : ""}`} title={item.bookmarked ? "Remove bookmark" : "Bookmark resource"} aria-label={item.bookmarked ? "Remove bookmark" : "Bookmark resource"} onClick={() => bookmark.mutate({ resourceId: item.id })}>{item.bookmarked ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}</button></div>
      <div className="resource-category">{item.category.toUpperCase()} <span>·</span> {item.difficulty.toUpperCase()}</div><h2>{item.title}</h2><p>{item.description}</p>
      <div className="resource-meta"><span>{item.skill}</span><span><Clock3 size={13} /> {item.estimatedMinutes} min</span><span>{item.isFree ? "FREE" : "PAID"}</span></div>
      <div className="resource-card-bottom"><a href={item.url} target="_blank" rel="noopener noreferrer" className="resource-open">Open resource <ExternalLink size={14} /></a><button className={`completion-toggle ${item.completed ? "complete" : ""}`} onClick={() => complete.mutate({ resourceId: item.id })}>{item.completed ? <><Check size={14} /> Complete</> : <>Mark done <ArrowUpRight size={14} /></>}</button></div>
    </article>)}</div>}
    <div className="content-note"><span>Resource listings are recommendations, not endorsements. Check each provider’s terms and availability.</span></div>
  </div>;
}
