import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Bell, BookOpen, BarChart3, CheckSquare, ChevronDown, Code2, Compass, GraduationCap, LayoutDashboard, LogOut, Menu, MessageSquare, Search, Settings, ShieldCheck, StickyNote, Target, X } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import type { ReactNode } from "react";
import { useAuth } from "@/_core/hooks/useAuth";

const studentNavigation = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Courses", href: "/courses", icon: GraduationCap },
  { label: "Career paths", href: "/careers", icon: Compass },
  { label: "Learning resources", href: "/resources", icon: BookOpen },
  { label: "Practice sets", href: "/practice", icon: Target },
  { label: "Coding practice", href: "/coding", icon: Code2 },
  { label: "Daily goals", href: "/goals", icon: CheckSquare },
  { label: "Progress analytics", href: "/analytics", icon: BarChart3 },
];
const personalNavigation = [
  { label: "My notes", href: "/notes", icon: StickyNote },
  { label: "Feedback", href: "/feedback", icon: MessageSquare },
];

export default function PortalShell({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const profile = trpc.portal.profile.get.useQuery();
  const notifications = trpc.portal.notifications.list.useQuery();
  const markRead = trpc.portal.notifications.markRead.useMutation({ onSuccess: () => notifications.refetch() });
  const [location, setLocation] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [query, setQuery] = useState("");
  const displayName = profile.data?.name || auth.user?.name || "Student";
  const initials = displayName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const unread = notifications.data?.filter((item) => !item.readAt).length ?? 0;

  const navigate = (href: string) => { setLocation(href); setMobileOpen(false); };
  const navItems = (items: typeof studentNavigation) => items.map(({ label, href, icon: Icon }) => (
    <button key={href} className={`nav-link ${location === href || (href === "/careers" && location.startsWith("/careers/")) ? "active" : ""}`} onClick={() => navigate(href)}>
      <Icon size={17} strokeWidth={1.8} /><span>{label}</span>{location === href && <i className="nav-active-mark" />}
    </button>
  ));
  const sidebar = (
    <>
      <div className="sidebar-brand"><a className="brand-lockup" href="/dashboard"><span className="brand-mark"><i /><i /><i /><b /></span><span>PATHWAY<span className="brand-dot">.</span></span></a><span className="brand-caption">PLACEMENT STUDIO</span></div>
      <div className="nav-section-label">WORKSPACE</div>
      <nav className="workspace-nav" aria-label="Workspace navigation">{navItems(studentNavigation)}</nav>
      <div className="nav-section-label nav-section-spaced">YOUR SPACE</div>
      <nav className="workspace-nav" aria-label="Personal navigation">{navItems(personalNavigation)}</nav>
      {profile.data?.role === "admin" && <>
        <div className="nav-section-label nav-section-spaced">ADMINISTRATION</div>
        <nav className="workspace-nav"><button className={`nav-link ${location === "/admin" ? "active" : ""}`} onClick={() => navigate("/admin")}><ShieldCheck size={17} /><span>Content studio</span></button></nav>
      </>}
      <div className="sidebar-bottom">
        <div className="sidebar-prompt"><span className="prompt-spark">✳</span><strong>Keep the rhythm.</strong><span>One focused session is a good next step.</span><button onClick={() => navigate("/goals")}>View today’s goals <ChevronDown size={13} /></button></div>
        <div className="sidebar-user"><div className="user-avatar">{initials || "S"}</div><div className="sidebar-user-copy"><strong>{displayName}</strong><span>{profile.data?.email || auth.user?.email || "Student account"}</span></div><button className="user-menu-button" aria-label="Sign out" title="Sign out" onClick={() => auth.logout().then(() => setLocation("/"))}><LogOut size={16} /></button></div>
      </div>
    </>
  );

  return <div className="workspace-frame">
    <aside className="desktop-sidebar">{sidebar}</aside>
    {mobileOpen && <div className="mobile-nav-backdrop" onClick={() => setMobileOpen(false)} />}
    <aside className={`mobile-sidebar ${mobileOpen ? "open" : ""}`}>
      <button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19} /></button>{sidebar}
    </aside>
    <div className="workspace-main">
      <header className="workspace-topbar">
        <button className="mobile-menu-trigger" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={19} /></button>
        <div className="topbar-breadcrumb"><span>Workspace</span><i>/</i><strong>{[...studentNavigation, ...personalNavigation].find((item) => item.href === location)?.label ?? (location.startsWith("/careers/") ? "Career roadmap" : location.replace("/", "").replace(/^./, (c) => c.toUpperCase()))}</strong></div>
        <form className="global-search" onSubmit={(event) => { event.preventDefault(); if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`); }}>
          <Search size={15} /><input aria-label="Search careers, courses and resources" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search anything..." /><kbd>⌘ K</kbd>
        </form>
        <div className="topbar-actions">
          <button className={`icon-action notification-trigger ${noticeOpen ? "selected" : ""}`} aria-label="Notifications" onClick={() => setNoticeOpen((value) => !value)}><Bell size={18} />{unread > 0 && <i className="notification-count">{unread}</i>}</button>
          <button className="topbar-avatar" aria-label="Open profile" onClick={() => navigate("/profile")}>{initials || "S"}</button>
        </div>
        {noticeOpen && <div className="notification-popover"><div className="popover-heading"><strong>Notifications</strong><span>{unread ? `${unread} unread` : "Up to date"}</span></div>{notifications.isLoading ? <p className="muted-copy">Loading notifications…</p> : !notifications.data?.length ? <div className="popover-empty"><Bell size={17} /><p>No notifications yet.</p><span>Updates will appear here when there’s something new.</span></div> : notifications.data.map((item) => <button key={item.id} className={`notification-row ${item.readAt ? "read" : ""}`} onClick={() => !item.readAt && markRead.mutate({ id: item.id })}><i /><span><strong>{item.title}</strong><small>{item.body}</small></span></button>)}</div>}
      </header>
      <main className="workspace-content">{children}</main>
      <footer className="workspace-footer"><span>PATHWAY · YOUR WORK, YOUR MOMENTUM</span><a href="/settings" onClick={(e) => { e.preventDefault(); navigate("/settings"); }}><Settings size={13} /> Preferences</a></footer>
    </div>
  </div>;
}
