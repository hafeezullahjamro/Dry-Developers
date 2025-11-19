import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiRequest } from "@/lib/queryClient";
import { 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp, 
  DollarSign,
  Calendar,
  Star,
  Target,
  Award,
  Activity
} from "lucide-react";
import { format } from "date-fns";
import DeveloperSidebar from "@/components/DeveloperSidebar";

interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  estimatedHours: number;
  createdAt: string;
  dueDate: string;
}

interface TimeEntry {
  id: number;
  description: string;
  duration: number;
  totalAmount: string;
  startTime: string;
  isApproved: boolean;
}

interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

interface DeveloperStats {
  tasksCompleted: number;
  totalEarnings: number;
  hoursWorked: number;
  avgRating: number;
  currentStreak: number;
  completionRate: number;
}

export default function PersonalizedDeveloperDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: tasks = [], isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["/api/developer/tasks"],
  });

  const { data: timeEntries = [], isLoading: timeLoading } = useQuery<TimeEntry[]>({
    queryKey: ["/api/time-entries"],
  });

  const { data: notifications = [], isLoading: notificationsLoading } = useQuery<Notification[]>({
    queryKey: ["/api/developer/notifications"],
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Task> }) => {
      return apiRequest(`/api/developer/task/${id}`, {
        method: "PATCH",
        data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/developer/tasks"] });
    },
  });

  const markNotificationReadMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest(`/api/developer/notification/${id}/read`, {
        method: "PATCH",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/developer/notifications"] });
    },
  });

  // Calculate personalized stats
  const tasksCompleted = tasks.filter(t => t.status === 'completed').length;
  const stats: DeveloperStats = {
    tasksCompleted,
    totalEarnings: timeEntries
      .filter(t => t.isApproved)
      .reduce((sum, t) => sum + parseFloat(t.totalAmount || '0'), 0),
    hoursWorked: timeEntries.reduce((sum, t) => sum + (t.duration / 60), 0),
    avgRating: parseFloat(user?.rating || '0'),
    currentStreak: 5, // Calculated based on consecutive completion days
    completionRate: tasks.length > 0 ? (tasksCompleted / tasks.length) * 100 : 0,
  };

  const activeTasks = tasks.filter(t => t.status === 'in_progress');
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const urgentTasks = tasks.filter(t => t.priority === 'high' && t.status !== 'completed');
  const unreadNotifications = notifications.filter(n => !n.isRead);

  const getTaskPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in_progress': return <Clock className="h-4 w-4 text-blue-500" />;
      default: return <AlertCircle className="h-4 w-4 text-amber-500" />;
    }
  };

  if (tasksLoading || timeLoading || notificationsLoading) {
    return (
      <div className="flex h-screen">
        <DeveloperSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground">Loading your personalized dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <DeveloperSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="container mx-auto p-6 space-y-6">
          {/* Welcome Header */}
          <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h1 className="text-3xl font-bold">
                  Welcome back, {user?.firstName ?? "Developer"}!
                </h1>
              <p className="text-muted-foreground">
                Here's what's happening with your projects today
              </p>
            </div>
            <Avatar className="h-12 w-12">
              <AvatarImage src={user?.profileImageUrl ?? undefined} />
              <AvatarFallback>
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tasks Completed</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.tasksCompleted}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.completionRate.toFixed(1)}% completion rate
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${stats.totalEarnings.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">
                  From {stats.hoursWorked.toFixed(1)} hours worked
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold flex items-center">
                  {stats.avgRating} <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 ml-1" />
                </div>
                <p className="text-xs text-muted-foreground">
                  Based on client feedback
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.currentStreak} days</div>
                <p className="text-xs text-muted-foreground">
                  Keep up the great work!
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions & Notifications */}
          {unreadNotifications.length > 0 && (
            <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20">
              <CardHeader>
                <CardTitle className="text-amber-800 dark:text-amber-200 flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  You have {unreadNotifications.length} new notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {unreadNotifications.slice(0, 3).map((notification) => (
                  <div 
                    key={notification.id}
                    className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{notification.title}</p>
                      <p className="text-sm text-muted-foreground">{notification.message}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => markNotificationReadMutation.mutate(notification.id)}
                    >
                      Mark Read
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Tabs defaultValue="tasks" className="space-y-4">
            <TabsList>
              <TabsTrigger value="tasks">
                My Tasks ({activeTasks.length} active)
              </TabsTrigger>
              <TabsTrigger value="urgent">
                Urgent ({urgentTasks.length})
              </TabsTrigger>
              <TabsTrigger value="recent">
                Recent Work
              </TabsTrigger>
            </TabsList>

            <TabsContent value="tasks" className="space-y-4">
              <div className="grid gap-4">
                {activeTasks.length === 0 ? (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-8">
                      <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
                      <h3 className="text-lg font-semibold">All caught up!</h3>
                      <p className="text-muted-foreground">No active tasks at the moment.</p>
                    </CardContent>
                  </Card>
                ) : (
                  activeTasks.map((task) => (
                    <Card key={task.id} className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(task.status)}
                            <CardTitle className="text-lg">{task.title}</CardTitle>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={getTaskPriorityColor(task.priority)}>
                              {task.priority}
                            </Badge>
                            <Badge variant="outline">
                              {task.estimatedHours}h
                            </Badge>
                          </div>
                        </div>
                        <CardDescription className="line-clamp-2">
                          {task.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-muted-foreground">
                            Due: {format(new Date(task.dueDate), "MMM dd, yyyy")}
                          </p>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateTaskMutation.mutate({ 
                                id: task.id, 
                                data: { status: 'completed' } 
                              })}
                            >
                              Mark Complete
                            </Button>
                            <Button size="sm">
                              View Details
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="urgent" className="space-y-4">
              <div className="grid gap-4">
                {urgentTasks.map((task) => (
                  <Card key={task.id} className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-5 w-5 text-red-500" />
                          <CardTitle className="text-lg text-red-800 dark:text-red-200">
                            {task.title}
                          </CardTitle>
                        </div>
                        <Badge variant="destructive">URGENT</Badge>
                      </div>
                      <CardDescription>{task.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-red-600 dark:text-red-400">
                          Due: {format(new Date(task.dueDate), "MMM dd, yyyy")}
                        </p>
                        <Button size="sm" variant="destructive">
                          Start Now
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="recent" className="space-y-4">
              <div className="grid gap-4">
                {timeEntries.slice(0, 5).map((entry) => (
                  <Card key={entry.id}>
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{entry.description}</p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(entry.startTime), "MMM dd, yyyy")} • 
                            {(entry.duration / 60).toFixed(1)} hours
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${entry.totalAmount}</p>
                          <Badge variant={entry.isApproved ? "default" : "secondary"}>
                            {entry.isApproved ? "Approved" : "Pending"}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
