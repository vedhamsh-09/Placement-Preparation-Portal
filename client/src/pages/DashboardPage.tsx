import { Button } from "@/components/ui/button";
import { MetricCard, PageHeading, Panel, EmptyState, LoadingState, ErrorState } from "@/components/PortalParts";
import { trpc } from "@/lib/trpc";
import { Activity, ArrowRight, BookOpen, Clock3, Flame, GraduationCap, Target } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useLocation } from "wouter";

export default function DashboardPage() {
  const profile = trpc.portal.profile.get.useQuery();
  const overview = trpc.portal.overview.useQuery();
  const analytics = trpc.portal.analytics.useQuery();
  const goals = trpc.portal.goals.today.useQuery();
  const addSession = trpc.portal.logStudySession.useMutation({
    onSuccess: async () => { toast.success("Study session added to your activity."); await Promise.all([overview.refetch(), analytics.refetch()]); },
    onError: (error) => toast.error(error.message),
  });
  const [, setLocation] = useLocation();
  const [title, setTitle] = useState("Focused study session");
  const [minutes, setMinutes] = useState("25");
  const name = profile.data?.name?.split(" ")[0] || "there";
  const now = new Date();
  const today = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(now);
  const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 18 ? "Good afternoon" : "Good evening";
  const dailyLines = ["Small, consistent efforts today create extraordinary careers.", "A clear next step beats a perfect plan.", "Practice turns intention into confidence.", "Your pace is valid. Keep the work honest.", "Progress is built one focused session at a time.", "Learn the fundamentals; let the opportunity follow.", "Show up for the skill you want to master."];
  const dayOfYear = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 1)) / 86400000);
  const dailyLine = dailyLines[dayOfYear % dailyLines.length];
  const activeGoalCount = goals.data?.filter((goal) => Boolean(goal.completedAt)).length ?? 0;

  if (overview.isLoading || profile.isLoading) return <LoadingState />;
  if (profile.error) return <ErrorState message="Your profile could not be loaded." onRetry={() => profile.refetch()} />;
  if (overview.error) return <ErrorState message="Your dashboard data could not be loaded." onRetry={() => overview.refetch()} />;
  const data = overview.data!;
  const chartData = (analytics.data?.activity ?? []).map((item) => ({ ...item, label: new Intl.DateTimeFormat("en", { weekday: "short" }).format(new Date(`${item.date}T12:00:00Z`)) }));

  return <div className="page-stack">
    <PageHeading eyebrow={`YOUR WORKSPACE · ${today.toUpperCase()}`} title={<>{greeting}, <em>{name}.</em></>} description={`“${dailyLine}”`} action={<span className="date-chip"><span className="live-pip" /> YOUR JOURNEY, YOUR PACE</span>} />

    <section className="dashboard-hero-card">
      <div className="dashboard-hero-copy"><span className="hero-card-kicker"><i /> ONE SESSION AT A TIME</span><h2>Make room for<br /><em>focused progress.</em></h2><p>Log what you worked on. Your timeline and insights will reflect what you actually record.</p></div>
      <form className="session-form" onSubmit={(event) => { event.preventDefault(); const value = Number(minutes); if (title.trim().length < 2 || !Number.isInteger(value) || value < 1 || value > 240) { toast.error("Enter an activity and 1–240 minutes."); return; } addSession.mutate({ title: title.trim(), minutes: value }); }}>
        <label>WHAT DID YOU WORK ON?<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={180} required /></label>
        <label>MINUTES<input type="number" min="1" max="240" value={minutes} onChange={(event) => setMinutes(event.target.value)} required /></label>
        <Button className="button-primary" disabled={addSession.isPending}>{addSession.isPending ? "Saving…" : "Log this session"}<ArrowRight size={15} /></Button>
        <small>Self-reported activity. Nothing is counted until you save it.</small>
      </form>
      <div className="hero-decoration"><span>FOCUS</span><i /><i /><i /><i /><i /></div>
    </section>

    <div className="metric-grid dashboard-metric-grid">
      <MetricCard label="LEARNING TIME" value={data.totalStudyHours} unit="h" detail={`${data.weeklyStudyHours}h this week · ${data.monthlyStudyHours}h in 30 days`} icon={Clock3} accent="pink" />
      <MetricCard label="CURRENT STREAK" value={data.currentStreak} unit={data.currentStreak === 1 ? "day" : "days"} detail={data.currentStreak ? `Longest saved streak: ${data.longestStreak} days` : "Log a study session to begin"} icon={Flame} accent="violet" />
      <MetricCard label="PRACTICE ATTEMPTS" value={data.problemsSolved} detail={data.problemsSolved ? `${data.practiceAccuracy}% accuracy across attempts` : "Your first attempt is waiting"} icon={Target} accent="blue" />
      <MetricCard label="RESOURCE COMPLETIONS" value={data.completedResources} detail={data.completedResources ? "Marked complete in your library" : "Finish a resource to record progress"} icon={BookOpen} accent="green" />
      <MetricCard label="COURSES ENROLLED" value={data.coursesEnrolled} detail={`${data.coursesCompleted} completed · ${data.lessonsCompleted} lessons done`} icon={GraduationCap} accent="violet" />
    </div>
    <div className="weekly-streak-strip"><span className="panel-meta">LAST 7 DAYS · SAVED STUDY TIME</span><div className="weekly-streak-days">{data.weeklyActivity.map((day) => <div key={day.date} className={day.studied ? "studied" : ""}><span>{new Intl.DateTimeFormat("en", { weekday: "short" }).format(new Date(`${day.date}T12:00:00Z`))}</span><i>{day.studied ? "✓" : ""}</i><small>{day.minutes ? `${day.minutes}m` : "—"}</small></div>)}</div><span className="weekly-streak-summary">{data.weeklyStudyHours} study hours this week</span></div>

    <div className="dashboard-grid-main">
      <Panel title="Learning rhythm" aside={<span className="panel-meta">LAST 30 DAYS · SELF-REPORTED STUDY TIME</span>} className="chart-panel">
        {analytics.isLoading ? <LoadingState label="Loading activity" /> : analytics.error ? <ErrorState message="Your activity chart could not be loaded." onRetry={() => analytics.refetch()} /> : !chartData.some((item) => item.minutes > 0) ? <EmptyState icon={Activity} title="Your timeline starts here" detail="Save a self-reported study session to plot real minutes here. Practice attempts are counted separately, not converted into guessed study time." action={<Button variant="outline" size="sm" onClick={() => document.querySelector<HTMLInputElement>(".session-form input")?.focus()}>Log a study session <Clock3 size={14} /></Button>} /> : <div className="activity-chart"><ResponsiveContainer width="100%" height={220}><BarChart data={chartData} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}><CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} /><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#878996", fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#878996", fontSize: 11 }} /><Tooltip contentStyle={{ background: "#171820", border: "1px solid rgba(255,255,255,.1)", borderRadius: 12, color: "#f4f3f8" }} formatter={(value) => [`${value} min`, "Self-reported study time"]} /><Bar dataKey="minutes" fill="#ed426b" radius={[5, 5, 1, 1]} maxBarSize={27} /></BarChart></ResponsiveContainer></div>}
      </Panel>
      <Panel title="Today, by your plan" aside={<button className="quiet-link" onClick={() => setLocation("/goals")}>Manage <ArrowRight size={13} /></button>} className="goals-preview-panel">
        {goals.isLoading ? <LoadingState label="Loading today's goals" /> : goals.error ? <ErrorState message="Today's goals could not be loaded." onRetry={() => goals.refetch()} /> : !goals.data?.length ? <EmptyState icon={Target} title="Choose a focus for today" detail="Add a small, specific goal. It stays on your account and is yours to update." action={<Button variant="outline" size="sm" onClick={() => setLocation("/goals")}>Set a daily goal <ArrowRight size={14} /></Button>} /> : <div className="goal-preview-list">{goals.data.slice(0, 4).map((goal) => <button key={goal.id} className="goal-preview-item" onClick={() => setLocation("/goals")}><span className={`goal-check ${goal.completedAt ? "done" : ""}`}>{goal.completedAt ? "✓" : ""}</span><span>{goal.label}</span></button>)}<div className="goal-progress-caption"><span>{activeGoalCount} of {goals.data.length} complete</span><span>{Math.round(activeGoalCount / goals.data.length * 100)}%</span></div><div className="progress-line"><i style={{ width: `${Math.round(activeGoalCount / goals.data.length * 100)}%` }} /></div></div>}
      </Panel>
    </div>

    <div className="dashboard-grid-lower">
      <Panel title="Recent activity" aside={<button className="quiet-link" onClick={() => setLocation("/analytics")}>View analytics <ArrowRight size={13} /></button>}>
        {!data.recent.length ? <div className="compact-empty"><BookOpen size={17} /><span>No activity recorded yet. Your work will appear here as you use the portal.</span></div> : <div className="recent-list">{data.recent.map((item) => <div className="recent-row" key={item.id}><span className="recent-icon"><Activity size={15} /></span><span className="recent-copy"><strong>{item.title}</strong><small>{item.kind.replaceAll("-", " ")} · {new Date(item.createdAt).toLocaleString()}</small></span><b>{item.minutes ? `${item.minutes}m` : "Done"}</b></div>)}</div>}
      </Panel>
      <aside className="next-step-card"><div className="next-step-spark">✳</div><span className="panel-meta">A CLEAR NEXT STEP</span><h3>Pick one skill.<br /><em>Go a little deeper.</em></h3><p>Browse structured roadmaps, then mark phases as you complete them.</p><Button variant="outline" onClick={() => setLocation("/careers")}>Explore career paths <ArrowRight size={15} /></Button></aside>
    </div>
  </div>;
}
