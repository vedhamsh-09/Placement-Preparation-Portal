import { Button } from "@/components/ui/button";
import { ArrowRight, CircleAlert, LoaderCircle, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

export function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: ReactNode; description?: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="section-kicker">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action && <div className="page-heading-action">{action}</div>}</div>;
}

export function Panel({ title, aside, children, className = "" }: { title?: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`surface-panel ${className}`}><div className="panel-top">{title && <h2>{title}</h2>}{aside}</div>{children}</section>;
}

export function LoadingState({ label = "Loading your workspace" }: { label?: string }) {
  return <div className="state-card"><LoaderCircle className="spin" size={22} /><span>{label}…</span></div>;
}

export function ErrorState({ message = "We couldn’t load this right now.", onRetry }: { message?: string; onRetry?: () => void }) {
  return <div className="state-card state-error"><CircleAlert size={21} /><span>{message}</span>{onRetry && <Button variant="outline" size="sm" onClick={onRetry}>Try again <ArrowRight size={14} /></Button>}</div>;
}

export function EmptyState({ icon: Icon = Sparkles, title, detail, action }: { icon?: typeof Sparkles; title: string; detail: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon"><Icon size={19} /></div><strong>{title}</strong><p>{detail}</p>{action}</div>;
}

export function MetricCard({ label, value, unit, detail, icon: Icon, accent = "pink" }: { label: string; value: string | number; unit?: string; detail: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number }>; accent?: string }) {
  return <article className={`metric-card accent-${accent}`}><div className="metric-top"><span>{label}</span><Icon size={17} strokeWidth={1.7} /></div><div className="metric-value">{value}<small>{unit}</small></div><div className="metric-detail">{detail}</div><div className="metric-sheen" /></article>;
}

export function ProgressLine({ value, label, suffix = "%" }: { value: number; label?: string; suffix?: string }) {
  const safe = Math.max(0, Math.min(100, value));
  return <div className="progress-line-wrap">{label && <div className="progress-line-label"><span>{label}</span><strong>{safe}{suffix}</strong></div>}<div className="progress-line"><i style={{ width: `${safe}%` }} /></div></div>;
}
