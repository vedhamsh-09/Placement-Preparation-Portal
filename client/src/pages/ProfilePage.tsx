import { Button } from "@/components/ui/button";
import { ErrorState, LoadingState, PageHeading, Panel } from "@/components/PortalParts";
import { trpc } from "@/lib/trpc";
import { ArrowRight, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function ProfilePage() {
  const profile = trpc.portal.profile.get.useQuery();
  const utils = trpc.useUtils();
  const save = trpc.portal.profile.save.useMutation({ onSuccess: async () => { await utils.portal.profile.get.invalidate(); toast.success("Profile saved."); }, onError: (error) => toast.error(error.message) });
  const [fields, setFields] = useState({ university: "", college: "", department: "", graduationYear: "", studentId: "", careerGoal: "", skillLevel: "beginner" as "beginner" | "intermediate" | "advanced" });
  useEffect(() => { if (profile.data) setFields({ university: profile.data.university, college: profile.data.college, department: profile.data.department, graduationYear: profile.data.graduationYear?.toString() ?? "", studentId: profile.data.studentId, careerGoal: profile.data.careerGoal, skillLevel: profile.data.skillLevel }); }, [profile.data]);
  if (profile.isLoading) return <LoadingState label="Loading your profile" />;
  if (profile.error || !profile.data) return <ErrorState message="Your profile could not be loaded." onRetry={() => profile.refetch()} />;
  const set = (key: keyof typeof fields, value: string) => setFields((current) => ({ ...current, [key]: value }));
  return <div className="page-stack">
    <PageHeading eyebrow="YOUR ACCOUNT" title={<>A path that feels <em>like yours.</em></>} description="Add context so your learning space can reflect where you are and where you want to go." action={<div className="profile-avatar-large">{profile.data.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</div>} />
    <div className="profile-layout"><Panel title="Student profile" aside={<span className="panel-meta">SAVED PRIVATELY TO YOUR ACCOUNT</span>}>
      <form className="profile-form" onSubmit={(event) => { event.preventDefault(); const year = fields.graduationYear.trim() ? Number(fields.graduationYear) : null; if (year !== null && (!Number.isInteger(year) || year < 2020 || year > 2100)) { toast.error("Enter a graduation year between 2020 and 2100."); return; } save.mutate({ ...fields, graduationYear: year }); }}>
        <div className="identity-readonly"><span className="identity-icon"><UserRound size={17} /></span><span><small>ACCOUNT NAME</small><strong>{profile.data.name || "Student"}</strong></span><span className="identity-email">{profile.data.email || "Email not provided by sign-in"}</span></div>
        <div className="form-grid"><label>University<input value={fields.university} onChange={(event) => set("university", event.target.value)} maxLength={200} placeholder="e.g. Your university" /></label><label>College<input value={fields.college} onChange={(event) => set("college", event.target.value)} maxLength={200} placeholder="College or school" /></label><label>Department<input value={fields.department} onChange={(event) => set("department", event.target.value)} maxLength={160} placeholder="e.g. Computer Science" /></label><label>Graduation year<input type="number" min="2020" max="2100" value={fields.graduationYear} onChange={(event) => set("graduationYear", event.target.value)} placeholder="2027" /></label><label>Student ID <span className="optional-label">OPTIONAL</span><input value={fields.studentId} onChange={(event) => set("studentId", event.target.value)} maxLength={100} placeholder="Add if useful to you" /></label><label>Career goal<input value={fields.careerGoal} onChange={(event) => set("careerGoal", event.target.value)} maxLength={160} placeholder="e.g. Full Stack Developer" /></label><label>Current skill level<select value={fields.skillLevel} onChange={(event) => set("skillLevel", event.target.value as typeof fields.skillLevel)}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label></div>
        <div className="form-footer"><span>Your sign-in identity is managed by Manus and cannot be changed here.</span><Button className="button-primary" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save profile"}<ArrowRight size={15} /></Button></div>
      </form>
    </Panel><aside className="profile-side-card"><div className="profile-side-orbit">✳</div><span className="panel-meta">PERSONALIZATION</span><h3>Useful context.<br /><em>No invented progress.</em></h3><p>Your dashboard metrics are based on your saved sessions and practice attempts. Profile fields help tailor your direction, but do not create activity or readiness scores.</p></aside></div>
  </div>;
}
