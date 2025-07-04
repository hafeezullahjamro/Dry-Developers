import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { 
  LayoutDashboard, 
  Clock, 
  BookOpen, 
  Calendar,
  User,
  LogOut,
  Home
} from "lucide-react";

export default function DeveloperSidebar() {
  const [location] = useLocation();
  const { user } = useAuth();

  const navigation = [
    { name: "Dashboard", href: "/developer", icon: LayoutDashboard },
    { name: "Time Tracking", href: "/time-tracking", icon: Clock },
    { name: "Knowledge Base", href: "/knowledge-base", icon: BookOpen },
    { name: "Team Calendar", href: "/meetings", icon: Calendar },
  ];

  const isActive = (href: string) => {
    if (href === "/developer") {
      return location === href;
    }
    return location.startsWith(href);
  };

  return (
    <div className="flex flex-col h-screen w-64 bg-card border-r border-border">
      {/* Header */}
      <div className="flex items-center h-16 px-6 border-b border-border">
        <Link href="/">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">DRY</span>
            </div>
            <span className="font-semibold text-lg">Developers</span>
          </div>
        </Link>
      </div>

      {/* User Info */}
      <div className="px-6 py-4 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-medium text-sm">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-muted-foreground">{user?.role}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.name} href={item.href}>
              <Button
                variant={isActive(item.href) ? "secondary" : "ghost"}
                className="w-full justify-start gap-3"
              >
                <Icon className="h-4 w-4" />
                {item.name}
              </Button>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border space-y-2">
        <Link href="/">
          <Button variant="ghost" className="w-full justify-start gap-3">
            <Home className="h-4 w-4" />
            Home
          </Button>
        </Link>
        <Button 
          variant="ghost" 
          className="w-full justify-start gap-3 text-destructive hover:text-destructive"
          onClick={() => window.location.href = "/api/logout"}
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}