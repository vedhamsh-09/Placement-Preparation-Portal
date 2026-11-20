import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState, MetricCard, PageHeading, ProgressLine } from "@/components/PortalParts";
import { trpc } from "@/lib/trpc";
import { BookOpen, Check, CheckCircle2, ChevronDown, GraduationCap, Search, Target } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

type CourseView = "in_progress" | "completed" | "domains" | "offerings";

export default function CoursesPage() {
  const [view, setView] = useState<CourseView>("in_progress");
  const [domain, setDomain] = useState("All domains");
  const [search, setSearch] = useState("");
  const [expandedCourse, setExpandedCourse] = useState<number | null>(null);
  const courses = trpc.portal.courses.list.useQuery();
  const utils = trpc.useUtils();
  const refresh = async () => Promise.all([
    utils.portal.courses.list.invalidate(),
    utils.portal.overview.invalidate(),
    utils.portal.analytics.invalidate(),
  ]);
  const enroll = trpc.portal.courses.enroll.useMutation({
    onSuccess: async () => { toast.success("Course added to My Courses."); await refresh(); },
    onError: (error) => toast.error(error.message),
  });
  const toggleLesson = trpc.portal.courses.toggleLesson.useMutation({
    onSuccess: async () => { await refresh(); },
    onError: (error) => toast.error(error.message),
  });

  const allCourses = courses.data ?? [];
  const enrolled = allCourses.filter((course) => course.enrollmentId !== null);
  const inProgress = enrolled.filter((course) => course.status === "in_progress");
  const completed = enrolled.filter((course) => course.status === "completed");
  const domains = [...new Set(allCourses.map((course) => course.domain))].sort();
  const totalLessons = enrolled.reduce((total, course) => total + course.totalLessons, 0);
  const lessonsDone = enrolled.reduce((total, course) => total + course.completedLessons, 0);
  const averageProgress = enrolled.length ? Math.round(enrolled.reduce((total, course) => total + course.progressPercent, 0) / enrolled.length) : 0;

  const visibleCourses = useMemo(() => {
    const term = search.trim().toLowerCase();
    return allCourses.filter((course) => {
      const matchesView = view === "in_progress" ? course.enrollmentId !== null && course.status === "in_progress"
        : view === "completed" ? course.status === "completed"
          : view === "offerings" ? course.enrollmentId === null
            : domain === "All domains" || course.domain === domain;
      const matchesSearch = !term || `${course.title} ${course.description} ${course.domain} ${course.difficulty}`.toLowerCase().includes(term);
      return matchesView && matchesSearch;
    });
  }, [allCourses, domain, search, view]);

  if (courses.isLoading) return <LoadingState label="Loading your courses" />;
  if (courses.error) return <ErrorState message="My Courses could not be loaded." onRetry={() => courses.refetch()} />;

  const tabs: { value: CourseView; label: string; count: number }[] = [
    { value: "in_progress", label: "In Progress", count: inProgress.length },
    { value: "completed", label: "Completed", count: completed.length },
    { value: "domains", label: "Domains", count: domains.length },
    { value: "offerings", label: "Offering Courses", count: allCourses.filter((course) => course.enrollmentId === null).length },
  ];

  return <div className="page-stack">
    <PageHeading eyebrow="YOUR LEARNING LIBRARY" title={<>My <em>Courses.</em></>} description="Enroll in a course, work through its lessons, and see progress update from the milestones you actually complete." action={<span className="count-chip"><GraduationCap size={14} /> {enrolled.length} ENROLLED</span>} />

    <div className="metric-grid courses-metrics">
      <MetricCard label="ENROLLED" value={enrolled.length} detail="Courses on your account" icon={BookOpen} accent="blue" />
      <MetricCard label="IN PROGRESS" value={inProgress.length} detail="Started and not yet complete" icon={Target} accent="violet" />
      <MetricCard label="COMPLETED" value={completed.length} detail="Every lesson marked done" icon={CheckCircle2} accent="green" />
      <MetricCard label="AVG PROGRESS" value={averageProgress} unit="%" detail="Across your enrolled courses" icon={GraduationCap} accent="pink" />
      <MetricCard label="LESSONS DONE" value={lessonsDone} unit={`/ ${totalLessons}`} detail="Saved lesson completions" icon={Check} accent="blue" />
    </div>

    <div className="course-tabs" role="group" aria-label="Filter courses">
      {tabs.map((tab) => <button key={tab.value} className={`course-tab ${view === tab.value ? "active" : ""}`} aria-pressed={view === tab.value} onClick={() => { setView(tab.value); setDomain("All domains"); }}>
        <span>{tab.label}</span><small>{tab.count}</small>
      </button>)}
    </div>

    {view === "domains" && <div className="course-domain-filters" aria-label="Filter by domain">
      {["All domains", ...domains].map((item) => <button key={item} className={`category-pill ${domain === item ? "active" : ""}`} aria-pressed={domain === item} onClick={() => setDomain(item)}>{item}</button>)}
    </div>}

    <div className="course-toolbar">
      <label className="filter-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search courses by title or domain…" aria-label="Search courses" /></label>
      <span>{visibleCourses.length} course{visibleCourses.length === 1 ? "" : "s"}</span>
    </div>

    {!visibleCourses.length ? <EmptyState icon={view === "in_progress" ? GraduationCap : BookOpen}
      title={view === "in_progress" ? "No courses in progress yet" : view === "completed" ? "No completed courses yet" : "No matching courses"}
      detail={view === "in_progress" ? "Choose an offering, enroll, and your private course progress will appear here." : "Try another search or filter, or explore the available course catalog."}
      action={view !== "offerings" ? <Button variant="outline" onClick={() => setView("offerings")}>Browse offering courses <ChevronDown size={14} /></Button> : undefined} />
      : <div className="course-grid">{visibleCourses.map((course) => {
        const isEnrolled = course.enrollmentId !== null;
        const expanded = expandedCourse === course.id;
        return <article className={`course-card ${expanded ? "expanded" : ""}`} key={course.id}>
          <div className="course-card-heading"><span className="course-card-icon"><BookOpen size={18} /></span><span className="course-card-domain">{course.domain}</span><span className={`course-status ${course.status === "completed" ? "complete" : isEnrolled ? "started" : "not-started"}`}>{course.status === "completed" ? "Completed" : isEnrolled ? "In progress" : "Not started"}</span></div>
          <h2>{course.title}</h2>
          <p className="course-card-description">{course.description}</p>
          <div className="course-card-meta"><span>{course.difficulty}</span><span>{course.modules.length} modules</span><span>{course.totalLessons} lessons</span></div>
          {isEnrolled && <ProgressLine value={course.progressPercent} label={`${course.completedLessons} of ${course.totalLessons} lessons`} />}
          <div className="course-card-actions">{isEnrolled
            ? <button className="course-content-toggle" aria-expanded={expanded} onClick={() => setExpandedCourse(expanded ? null : course.id)}>{expanded ? "Hide lessons" : "View lessons"}<ChevronDown size={15} className={expanded ? "rotated" : ""} /></button>
            : <Button className="button-primary" disabled={enroll.isPending} onClick={() => enroll.mutate({ courseId: course.id })}>{enroll.isPending ? "Enrolling…" : "Enroll in course"}<GraduationCap size={15} /></Button>}
          </div>
          {expanded && isEnrolled && <div className="course-module-list">{course.modules.map((module, moduleIndex) => <section className="course-module" key={`${module.title}-${moduleIndex}`}>
            <h3>{module.title}</h3>
            <div className="course-lesson-list">{module.lessons.map((lesson, lessonIndex) => {
              const lessonKey = `${moduleIndex}:${lessonIndex}`;
              const isDone = course.completedLessonKeys.includes(lessonKey);
              return <button key={lessonKey} className={`course-lesson-row ${isDone ? "done" : ""}`} disabled={toggleLesson.isPending} aria-pressed={isDone} onClick={() => toggleLesson.mutate({ courseId: course.id, lessonKey, completed: !isDone })}>
                <span className="course-lesson-check">{isDone && <Check size={13} />}</span><span>{lesson}</span>
              </button>;
            })}</div>
          </section>)}</div>}
        </article>;
      })}</div>}
  </div>;
}
