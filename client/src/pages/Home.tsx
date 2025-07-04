import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Home() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();

  const { data: tasks, error: tasksError } = useQuery({
    queryKey: ["/api/developer/tasks"],
    enabled: !!user,
  });

  const { data: notifications, error: notificationsError } = useQuery({
    queryKey: ["/api/developer/notifications"],
    enabled: !!user,
  });

  useEffect(() => {
    if (!isLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [user, isLoading, toast]);

  useEffect(() => {
    if (tasksError && isUnauthorizedError(tasksError)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [tasksError, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const userTasks = tasks || [];
  const userNotifications = notifications || [];
  const activeTasks = userTasks.filter((task: any) => task.status === "in_progress" || task.status === "pending");
  const completedTasks = userTasks.filter((task: any) => task.status === "completed");

  return (
    <div className="min-h-screen bg-dark">
      {/* Header */}
      <div className="bg-dark-light border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img 
                src={user.profileImageUrl || "https://via.placeholder.com/64x64"} 
                alt="Profile" 
                className="w-16 h-16 rounded-full object-cover"
              />
              <div>
                <h1 className="text-2xl font-bold">
                  Welcome back, {user.firstName || "Developer"}!
                </h1>
                <p className="text-gray-400">{user.position || "Developer"}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-dark rounded-lg px-4 py-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm">Online</span>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                className="border-primary hover:bg-primary/10"
              >
                <i className="fas fa-bell mr-2"></i>
                {userNotifications.filter((n: any) => !n.isRead).length} Notifications
              </Button>
              <Button 
                onClick={() => window.location.href = "/api/logout"}
                variant="outline"
                size="sm"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-dark-light border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Active Tasks</p>
                  <p className="text-2xl font-bold text-primary">{activeTasks.length}</p>
                </div>
                <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                  <i className="fas fa-tasks text-primary"></i>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-dark-light border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Completed</p>
                  <p className="text-2xl font-bold text-secondary">{completedTasks.length}</p>
                </div>
                <div className="w-12 h-12 bg-secondary/20 rounded-lg flex items-center justify-center">
                  <i className="fas fa-check-circle text-secondary"></i>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-dark-light border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">This Month</p>
                  <p className="text-2xl font-bold text-accent">${user.totalEarnings || "0.00"}</p>
                </div>
                <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center">
                  <i className="fas fa-dollar-sign text-accent"></i>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-dark-light border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Rating</p>
                  <p className="text-2xl font-bold text-yellow-500">{user.rating || "0.0"}/5</p>
                </div>
                <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                  <i className="fas fa-star text-yellow-500"></i>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Active Tasks */}
          <div className="lg:col-span-2">
            <Card className="bg-dark-light border-gray-700">
              <CardHeader>
                <CardTitle className="text-xl font-semibold">Active Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                {activeTasks.length === 0 ? (
                  <div className="text-center py-8">
                    <i className="fas fa-tasks text-4xl text-gray-600 mb-4"></i>
                    <p className="text-gray-400">No active tasks assigned</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeTasks.map((task: any) => (
                      <div key={task.id} className="bg-dark rounded-lg p-4 border-l-4 border-primary">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{task.title}</h3>
                          <Badge variant={task.status === "in_progress" ? "default" : "secondary"}>
                            {task.status.replace("_", " ")}
                          </Badge>
                        </div>
                        <p className="text-gray-400 text-sm mb-3">{task.description}</p>
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-400">
                            <i className="fas fa-clock mr-1"></i>
                            Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No deadline"}
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-24 bg-gray-700 rounded-full h-2">
                              <div 
                                className="bg-primary h-2 rounded-full" 
                                style={{ width: `${task.progress || 0}%` }}
                              ></div>
                            </div>
                            <span className="text-xs text-gray-400">{task.progress || 0}%</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Recent Notifications */}
            <Card className="bg-dark-light border-gray-700">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Recent Notifications</CardTitle>
              </CardHeader>
              <CardContent>
                {userNotifications.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-gray-400 text-sm">No notifications</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {userNotifications.slice(0, 5).map((notification: any) => (
                      <div key={notification.id} className="flex items-start space-x-3">
                        <div className={`w-2 h-2 rounded-full mt-2 ${
                          notification.type === "success" ? "bg-secondary" :
                          notification.type === "error" ? "bg-red-500" :
                          "bg-primary"
                        }`}></div>
                        <div>
                          <p className="text-sm">{notification.title}</p>
                          <p className="text-xs text-gray-400">
                            {new Date(notification.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-dark-light border-gray-700">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="ghost" className="w-full justify-start text-left">
                    <i className="fas fa-user-edit mr-3 text-primary"></i>
                    Edit Profile
                  </Button>
                  <Button variant="ghost" className="w-full justify-start text-left">
                    <i className="fas fa-chart-line mr-3 text-secondary"></i>
                    View Earnings
                  </Button>
                  <Button variant="ghost" className="w-full justify-start text-left">
                    <i className="fas fa-comments mr-3 text-accent"></i>
                    Team Chat
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
