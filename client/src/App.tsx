import { Switch, Route } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Home from "@/pages/Home";
import DeveloperDashboard from "@/pages/DeveloperDashboard";
import AdminDashboard from "@/pages/AdminDashboard";
import TimeTracking from "@/pages/TimeTracking";
import KnowledgeBase from "@/pages/KnowledgeBase";
import InvoiceManagement from "@/pages/InvoiceManagement";
import TeamCalendar from "@/pages/TeamCalendar";
import NotFound from "@/pages/not-found";
import { Toaster } from "@/components/ui/toaster";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      <Route path="/login" component={Login} />
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/developer" component={DeveloperDashboard} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/time-tracking" component={TimeTracking} />
          <Route path="/knowledge-base" component={KnowledgeBase} />
          <Route path="/invoices" component={InvoiceManagement} />
          <Route path="/meetings" component={TeamCalendar} />
          <Route path="/team-calendar" component={TeamCalendar} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Router />
      <Toaster />
    </div>
  );
}

export default App;
