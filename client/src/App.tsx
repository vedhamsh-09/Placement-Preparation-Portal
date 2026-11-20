import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import PortalShell from "@/components/PortalShell";
import { ErrorState, LoadingState } from "@/components/PortalParts";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "./const";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import NotFound from "./pages/NotFound";
import Home from "./pages/Home";
import DashboardPage from "./pages/DashboardPage";
import { CareersPage, CareerDetailPage } from "./pages/CareersPage";
import ResourcesPage from "./pages/ResourcesPage";
import PracticePage from "./pages/PracticePage";
import GoalsPage from "./pages/GoalsPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import FeedbackPage from "./pages/FeedbackPage";
import NotesPage from "./pages/NotesPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import AdminPage from "./pages/AdminPage";
import SearchPage from "./pages/SearchPage";
import CoursesPage from "./pages/CoursesPage";
import CodingPage from "./pages/CodingPage";

function SessionRequired() {
  return <div className="session-required"><div className="session-required-mark"><span className="brand-mark"><i /><i /><i /><b /></span></div><div className="section-kicker">YOUR PERSONAL WORKSPACE</div><h1>Sign in to continue.</h1><p>Your learning activity and progress are kept with your own account. Sign in to access them.</p><button className="button-primary session-login" onClick={() => { try { startLogin(); } catch { window.alert("Manus sign-in is not configured for this preview yet."); } }}>Continue with Manus <span>→</span></button><a href="/" className="back-link">Return to the public page</a></div>;
}

function RoutedPortalPage() {
  const [location] = useLocation();
  const path = location.split("?")[0];
  if (path === "/dashboard") return <DashboardPage />;
  if (path === "/careers") return <CareersPage />;
  if (path.startsWith("/careers/")) return <CareerDetailPage />;
  if (path === "/resources") return <ResourcesPage />;
  if (path === "/courses") return <CoursesPage />;
  if (path === "/practice") return <PracticePage />;
  if (path === "/coding") return <CodingPage />;
  if (path === "/goals") return <GoalsPage />;
  if (path === "/analytics") return <AnalyticsPage />;
  if (path === "/feedback") return <FeedbackPage />;
  if (path === "/notes") return <NotesPage />;
  if (path === "/profile") return <ProfilePage />;
  if (path === "/settings") return <SettingsPage />;
  if (path === "/admin") return <AdminPage />;
  if (path === "/search") return <SearchPage />;
  return <NotFound />;
}

function Workspace() {
  const auth = useAuth();
  if (auth.loading) return <div className="app-loading"><LoadingState /></div>;
  if (!auth.user) return <SessionRequired />;
  return <PortalShell><RoutedPortalPage /></PortalShell>;
}

function Router() {
  return <Switch>
    <Route path="/" component={Home} />
    <Route path="/dashboard" component={Workspace} />
    <Route path="/careers" component={Workspace} />
    <Route path="/careers/:slug" component={Workspace} />
    <Route path="/resources" component={Workspace} />
    <Route path="/courses" component={Workspace} />
    <Route path="/practice" component={Workspace} />
    <Route path="/coding" component={Workspace} />
    <Route path="/goals" component={Workspace} />
    <Route path="/analytics" component={Workspace} />
    <Route path="/feedback" component={Workspace} />
    <Route path="/notes" component={Workspace} />
    <Route path="/profile" component={Workspace} />
    <Route path="/settings" component={Workspace} />
    <Route path="/admin" component={Workspace} />
    <Route path="/search" component={Workspace} />
    <Route path="/404" component={NotFound} />
    <Route component={NotFound} />
  </Switch>;
}

export default function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="dark" switchable><TooltipProvider><Toaster /><Router /></TooltipProvider></ThemeProvider></ErrorBoundary>;
}
