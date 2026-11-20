import { Button } from "@/components/ui/button";
import { ErrorState, LoadingState, PageHeading, Panel } from "@/components/PortalParts";
import { useAuth } from "@/_core/hooks/useAuth";
import { useTheme } from "@/contexts/ThemeContext";
import { trpc } from "@/lib/trpc";
import { ArrowRight, Download, LogOut, Moon, ShieldCheck, Sun } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function SettingsPage() {
  const auth = useAuth();
  const profile = trpc.portal.profile.get.useQuery();
  const exportQuery = trpc.portal.exportData.useQuery(undefined, { enabled: false });
  const { theme, toggleTheme } = useTheme();
  const [, setLocation] = useLocation();
  const exportData = async () => {
    try {
      const result = await exportQuery.refetch();
      if (!result.data) throw new Error("No export data was returned.");
      const blob = new Blob([JSON.stringify(result.data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `pathway-account-export-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Your account export has been downloaded.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Export failed."); }
  };
  if (profile.isLoading) return <LoadingState label="Loading settings" />;
  if (profile.error || !profile.data) return <ErrorState message="Account settings could not be loaded." onRetry={() => profile.refetch()} />;
  return <div className="page-stack">
    <PageHeading eyebrow="PREFERENCES" title={<>Make this space <em>yours.</em></>} description="Manage appearance and get a copy of the information you’ve saved in the portal." />
    <Panel title="Appearance" aside={<span className="panel-meta">SAVED IN THIS BROWSER</span>}><div className="setting-row"><span className="setting-icon">{theme === "dark" ? <Moon size={17} /> : <Sun size={17} />}</span><span className="setting-copy"><strong>{theme === "dark" ? "Dark appearance" : "Light appearance"}</strong><small>Switch between a deep workspace and a light surface.</small></span><button className={`theme-switch ${theme === "dark" ? "on" : ""}`} role="switch" aria-checked={theme === "dark"} onClick={() => toggleTheme?.()}><i /></button></div></Panel>
    <Panel title="Account identity" aside={<span className="panel-meta">MANUS AUTHENTICATION</span>}><div className="setting-row"><span className="setting-icon"><ShieldCheck size={17} /></span><span className="setting-copy"><strong>{profile.data.name}</strong><small>{profile.data.email || "Your sign-in provider does not share an email address"} · Securely authenticated via Manus</small></span><Button variant="outline" onClick={() => setLocation("/profile")}>Edit profile <ArrowRight size={14} /></Button></div><p className="settings-note">Password management, email verification, and account recovery are handled by the sign-in provider. This project currently uses real Manus OAuth; separate Google or email/password flows are not presented as configured.</p></Panel>
    <Panel title="Your data" aside={<span className="panel-meta">PRIVATE TO YOUR ACCOUNT</span>}><div className="setting-row"><span className="setting-icon"><Download size={17} /></span><span className="setting-copy"><strong>Download a copy</strong><small>Export your saved profile, learning activity, goals, notes, feedback, practice attempts, and progress as JSON.</small></span><Button className="button-primary" disabled={exportQuery.isFetching} onClick={exportData}>{exportQuery.isFetching ? "Preparing…" : "Export my data"}<Download size={14} /></Button></div><p className="settings-note">Account deletion and physical removal of stored files are not enabled in this initial credit-conscious build. Contact the project administrator before requesting removal; no delete action is implied here.</p></Panel>
    <Panel title="Session" aside={<span className="panel-meta">THIS DEVICE</span>}><div className="setting-row"><span className="setting-icon"><LogOut size={17} /></span><span className="setting-copy"><strong>Sign out</strong><small>End your current portal session on this browser.</small></span><Button variant="outline" onClick={async () => { await auth.logout(); setLocation("/"); }}>Sign out <LogOut size={14} /></Button></div></Panel>
  </div>;
}
