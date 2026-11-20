import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState, PageHeading, Panel, ProgressLine } from "@/components/PortalParts";
import { trpc } from "@/lib/trpc";
import { ArrowRight, Check, Plus, Target } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function GoalsPage() {
  const goals = trpc.portal.goals.today.useQuery();
  const utils = trpc.useUtils();
  const [label, setLabel] = useState("");
  const add = trpc.portal.goals.add.useMutation({ onSuccess: async () => { setLabel(""); await Promise.all([goals.refetch(), utils.portal.overview.invalidate()]); toast.success("Goal added for today."); }, onError: (error) => toast.error(error.message) });
  const toggle = trpc.portal.goals.toggle.useMutation({ onSuccess: async () => { await Promise.all([goals.refetch(), utils.portal.overview.invalidate()]); }, onError: (error) => toast.error(error.message) });
  const completed = goals.data?.filter((goal) => Boolean(goal.completedAt)).length ?? 0;
  const percent = goals.data?.length ? Math.round(completed / goals.data.length * 100) : 0;
  return <div className="page-stack">
    <PageHeading eyebrow="DAILY GOALS" title={<>Small wins. <em>Real momentum.</em></>} description="Choose a handful of concrete things you want to complete today. Your list belongs to your account." action={<div className="count-chip"><Target size={14} /> {completed} COMPLETE</div>} />
    <div className="goals-page-layout"><Panel title="Today’s focus" aside={<span className="panel-meta">{new Intl.DateTimeFormat("en", { weekday: "long", month: "short", day: "numeric" }).format(new Date()).toUpperCase()}</span>} className="goals-main-panel">
      {goals.isLoading ? <LoadingState label="Loading your goals" /> : goals.error ? <ErrorState message="Your goals could not be loaded." onRetry={() => goals.refetch()} /> : !goals.data?.length ? <EmptyState icon={Target} title="Give today a clear direction" detail="A good goal is specific and achievable. Add your first focus below." /> : <div className="goal-list">{goals.data.map((goal) => <div className={`goal-row ${goal.completedAt ? "goal-row-done" : ""}`} key={goal.id}><button className={`goal-check ${goal.completedAt ? "done" : ""}`} aria-label={goal.completedAt ? "Mark goal incomplete" : "Mark goal complete"} onClick={() => toggle.mutate({ id: goal.id, completed: !goal.completedAt })}>{goal.completedAt && <Check size={14} />}</button><span className="goal-label">{goal.label}<small>{goal.completedAt ? `Completed ${new Date(goal.completedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : "Still in progress"}</small></span><span className="goal-state-label">{goal.completedAt ? "DONE" : "TODAY"}</span></div>)}</div>}
      <form className="goal-add-form" onSubmit={(event) => { event.preventDefault(); if (label.trim().length < 2) return; add.mutate({ label: label.trim(), target: 1 }); }}><input value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Add a specific focus for today..." maxLength={180} aria-label="New daily goal" /><Button className="button-primary" disabled={add.isPending || label.trim().length < 2}><Plus size={15} /> Add goal</Button></form>
    </Panel><aside className="goal-progress-side"><span className="panel-meta">TODAY’S MOMENTUM</span><div className="goal-progress-number">{percent}<small>%</small></div><ProgressLine value={percent} /><p>{goals.data?.length ? `${completed} of ${goals.data.length} goals complete.` : "Your next small step starts with one goal."}</p><div className="goal-side-foot"><span>Every checkmark is recorded to your account.</span><ArrowRight size={15} /></div></aside></div>
  </div>;
}
