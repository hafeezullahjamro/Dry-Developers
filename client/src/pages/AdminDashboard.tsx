import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { AdminDashboardStats } from "@shared/types";
import type {
  ClientRequest,
  Invoice,
  KnowledgeBase,
  Meeting,
  Project,
  Task,
  TimeEntry,
} from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { 
  Users, 
  CheckCircle, 
  XCircle, 
  Plus, 
  Clock, 
  DollarSign, 
  FileText, 
  Calendar,
  BarChart3,
  AlertCircle,
  TrendingUp,
  UserPlus,
  BookOpen
} from "lucide-react";
import AdminSidebar from "@/components/AdminSidebar";
import type { AdminDevelopersResponse } from "@/types/api";

type NewTaskPayload = {
  title: string;
  description: string;
  assignedTo: string;
  dueDate: string;
  payment: string;
  priority: "low" | "medium" | "high";
};

type CreateTaskPayload = Omit<NewTaskPayload, "payment"> & { payment: number };

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [newTaskData, setNewTaskData] = useState<NewTaskPayload>({
    title: "",
    description: "",
    assignedTo: "",
    dueDate: "",
    payment: "",
    priority: "medium",
  });

  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);

  const { data: stats } = useQuery<AdminDashboardStats>({
    queryKey: ["/api/admin/stats"],
    enabled: !!user && user.role === "admin",
  });

  const { data: developers } = useQuery<AdminDevelopersResponse>({
    queryKey: ["/api/admin/developers"],
    enabled: !!user && user.role === "admin",
  });

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/admin/tasks"],
    enabled: !!user && user.role === "admin",
  });

  const { data: clientRequests = [] } = useQuery<ClientRequest[]>({
    queryKey: ["/api/admin/client-requests"],
    enabled: !!user && user.role === "admin",
  });

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/admin/projects"],
    enabled: !!user && user.role === "admin",
  });

  const { data: timeEntries = [] } = useQuery<TimeEntry[]>({
    queryKey: ["/api/time-entries"],
    enabled: !!user && user.role === "admin",
  });

  const { data: invoices = [] } = useQuery<Invoice[]>({
    queryKey: ["/api/invoices"],
    enabled: !!user && user.role === "admin",
  });

  const { data: meetings = [] } = useQuery<Meeting[]>({
    queryKey: ["/api/meetings"],
    enabled: !!user && user.role === "admin",
  });

  const { data: knowledgeArticles = [] } = useQuery<KnowledgeBase[]>({
    queryKey: ["/api/knowledge-base"],
    enabled: !!user && user.role === "admin",
  });

  const updateDeveloperStatusMutation = useMutation({
    mutationFn: async ({ developerId, status }: { developerId: string; status: string }) => {
      return await apiRequest(`/api/admin/developer/${developerId}/status`, {
        method: "PATCH",
        data: { status },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/developers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Success",
        description: "Developer status updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to update developer status",
        variant: "destructive",
      });
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (taskData: CreateTaskPayload) => {
      return await apiRequest("/api/admin/task", {
        method: "POST",
        data: taskData,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tasks"] });
      toast({
        title: "Success",
        description: "Task created successfully",
      });
      setNewTaskData({
        title: "",
        description: "",
        assignedTo: "",
        dueDate: "",
        payment: "",
        priority: "medium",
      });
      setIsCreateTaskOpen(false);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to create task",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      toast({
        title: "Unauthorized",
        description: "Admin access required",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
      return;
    }
  }, [user, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return null;
  }

  const approvedDevelopers = developers?.approved ?? [];
  const pendingDevelopers = developers?.pending ?? [];
  const allTasks = tasks;
  const allClientRequests = clientRequests;
  const allProjects = projects;
  const totalTrackedHours = timeEntries.reduce(
    (acc, entry) => acc + ((entry.duration ?? 0) / 60),
    0,
  );
  const totalTrackedRevenue = timeEntries.reduce(
    (acc, entry) => acc + Number(entry.totalAmount ?? 0),
    0,
  );
  const totalInvoiceAmount = invoices.reduce(
    (acc, invoice) => acc + Number(invoice.totalAmount ?? 0),
    0,
  );
  const pendingInvoiceCount = invoices.filter((invoice) => invoice.status === "sent").length;
  const publicArticlesCount = knowledgeArticles.filter((article) => article.isPublic).length;
  const totalArticleViews = knowledgeArticles.reduce(
    (acc, article) => acc + (article.views ?? 0),
    0,
  );
  const meetingsThisWeek = meetings.filter(
    (meeting) => new Date(meeting.startTime) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  ).length;
  const upcomingMeetings = meetings.filter(
    (meeting) => new Date(meeting.startTime) > new Date(),
  ).length;

  const handleCreateTask = () => {
    if (!newTaskData.title || !newTaskData.description || !newTaskData.assignedTo) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const payload: CreateTaskPayload = {
      ...newTaskData,
      payment: parseFloat(newTaskData.payment) || 0,
    };
    createTaskMutation.mutate(payload);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <div className="bg-card border-b border-border">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
                <p className="text-muted-foreground">Manage your software house operations</p>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="bg-primary/10 rounded-lg px-4 py-2">
                  <span className="text-sm text-muted-foreground">Total Revenue: </span>
                  <span className="text-lg font-semibold text-primary">
                    ${stats?.totalRevenue || "0"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-6">
          
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm">Total Projects</p>
                    <p className="text-2xl font-bold text-primary">{stats?.totalProjects || 0}</p>
                  </div>
                  <BarChart3 className="h-8 w-8 text-primary/50" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm">Active Developers</p>
                    <p className="text-2xl font-bold text-green-600">{stats?.activeDevelopers || 0}</p>
                  </div>
                  <Users className="h-8 w-8 text-green-600/50" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm">Pending Tasks</p>
                    <p className="text-2xl font-bold text-orange-600">{stats?.pendingTasks || 0}</p>
                  </div>
                  <Clock className="h-8 w-8 text-orange-600/50" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm">Client Requests</p>
                    <p className="text-2xl font-bold text-blue-600">{stats?.clientRequests || 0}</p>
                  </div>
                  <FileText className="h-8 w-8 text-blue-600/50" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Dialog open={isCreateTaskOpen} onOpenChange={setIsCreateTaskOpen}>
              <DialogTrigger asChild>
                <Card className="cursor-pointer hover:bg-accent/50 transition-colors">
                  <CardContent className="p-6 text-center">
                    <Plus className="h-8 w-8 mx-auto mb-2 text-primary" />
                    <p className="font-medium">Create Task</p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Task</DialogTitle>
                  <DialogDescription>
                    Assign a new task to a developer
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    placeholder="Task title"
                    value={newTaskData.title}
                    onChange={(e) => setNewTaskData({ ...newTaskData, title: e.target.value })}
                  />
                  <Textarea
                    placeholder="Task description"
                    value={newTaskData.description}
                    onChange={(e) => setNewTaskData({ ...newTaskData, description: e.target.value })}
                  />
                  <Select 
                    value={newTaskData.assignedTo} 
                    onValueChange={(value) => setNewTaskData({ ...newTaskData, assignedTo: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Assign to developer" />
                    </SelectTrigger>
                    <SelectContent>
                      {approvedDevelopers.map((dev) => (
                        <SelectItem key={dev.id} value={dev.id}>
                          {dev.firstName} {dev.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="date"
                    value={newTaskData.dueDate}
                    onChange={(e) => setNewTaskData({ ...newTaskData, dueDate: e.target.value })}
                  />
                  <Input
                    type="number"
                    placeholder="Payment amount"
                    value={newTaskData.payment}
                    onChange={(e) => setNewTaskData({ ...newTaskData, payment: e.target.value })}
                  />
                  <Select 
                    value={newTaskData.priority} 
                    onValueChange={(value: NewTaskPayload["priority"]) =>
                      setNewTaskData({ ...newTaskData, priority: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low Priority</SelectItem>
                      <SelectItem value="medium">Medium Priority</SelectItem>
                      <SelectItem value="high">High Priority</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCreateTaskOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateTask} disabled={createTaskMutation.isPending}>
                    {createTaskMutation.isPending ? "Creating..." : "Create Task"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Card className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => window.location.href = "/time-tracking"}>
              <CardContent className="p-6 text-center">
                <Clock className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <p className="font-medium">Time Tracking</p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => window.location.href = "/invoices"}>
              <CardContent className="p-6 text-center">
                <DollarSign className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <p className="font-medium">Invoices</p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => window.location.href = "/knowledge-base"}>
              <CardContent className="p-6 text-center">
                <BookOpen className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                <p className="font-medium">Knowledge Base</p>
              </CardContent>
            </Card>
          </div>

          {/* Admin Tabs */}
          <Card>
            <CardContent className="p-6">
              <Tabs defaultValue="developers" className="w-full">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="developers">Developers</TabsTrigger>
                  <TabsTrigger value="tasks">Tasks</TabsTrigger>
                  <TabsTrigger value="projects">Projects</TabsTrigger>
                  <TabsTrigger value="clients">Client Requests</TabsTrigger>
                  <TabsTrigger value="advanced">Advanced Features</TabsTrigger>
                </TabsList>

                {/* Developers Tab */}
                <TabsContent value="developers" className="mt-6">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-semibold">Developer Management</h3>
                      <Badge variant="secondary">
                        {pendingDevelopers.length} pending approval
                      </Badge>
                    </div>
                    
                    {/* Pending Developers */}
                    {pendingDevelopers.length > 0 && (
                      <div>
                        <h4 className="text-lg font-medium mb-4 text-orange-600 flex items-center">
                          <AlertCircle className="h-5 w-5 mr-2" />
                          Pending Approval
                        </h4>
                        <div className="space-y-4">
                          {pendingDevelopers.map((dev) => (
                            <Card key={dev.id}>
                              <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-4">
                                    <img 
                                      src={dev.profileImageUrl || "https://via.placeholder.com/48x48"} 
                                      alt="Profile" 
                                      className="w-12 h-12 rounded-full object-cover"
                                    />
                                    <div>
                                      <h4 className="font-semibold">{dev.firstName} {dev.lastName}</h4>
                                      <p className="text-muted-foreground text-sm">{dev.email}</p>
                                      <p className="text-muted-foreground text-sm">{dev.position || "Developer"}</p>
                                    </div>
                                  </div>
                                  <div className="flex space-x-2">
                                    <Button
                                      size="sm"
                                      onClick={() => updateDeveloperStatusMutation.mutate({
                                        developerId: dev.id,
                                        status: "approved"
                                      })}
                                      disabled={updateDeveloperStatusMutation.isPending}
                                    >
                                      <CheckCircle className="h-4 w-4 mr-1" />
                                      Approve
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => updateDeveloperStatusMutation.mutate({
                                        developerId: dev.id,
                                        status: "rejected"
                                      })}
                                      disabled={updateDeveloperStatusMutation.isPending}
                                    >
                                      <XCircle className="h-4 w-4 mr-1" />
                                      Reject
                                    </Button>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Approved Developers */}
                    <div>
                      <h4 className="text-lg font-medium mb-4 text-green-600 flex items-center">
                        <CheckCircle className="h-5 w-5 mr-2" />
                        Approved Developers ({approvedDevelopers.length})
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {approvedDevelopers.map((dev) => (
                          <Card key={dev.id}>
                            <CardContent className="p-4">
                              <div className="flex items-center space-x-3">
                                <img 
                                  src={dev.profileImageUrl || "https://via.placeholder.com/40x40"} 
                                  alt="Profile" 
                                  className="w-10 h-10 rounded-full object-cover"
                                />
                                <div>
                                  <h4 className="font-semibold text-sm">{dev.firstName} {dev.lastName}</h4>
                                  <p className="text-muted-foreground text-xs">{dev.email}</p>
                                  <Badge variant="outline" className="text-xs">
                                    {dev.role || "Developer"}
                                  </Badge>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* Tasks Tab */}
                <TabsContent value="tasks" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-semibold">All Tasks ({allTasks.length})</h3>
                    </div>
                    
                    <div className="space-y-4">
                      {allTasks.map((task) => (
                        <Card key={task.id}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-semibold">{task.title}</h4>
                                <p className="text-muted-foreground text-sm">{task.description}</p>
                                <div className="flex items-center space-x-2 mt-2">
                                  <Badge variant={task.status === "completed" ? "default" : task.status === "in_progress" ? "secondary" : "outline"}>
                                    {task.status}
                                  </Badge>
                                  <Badge variant="outline">
                                    ${task.payment}
                                  </Badge>
                                  {task.dueDate && (
                                    <span className="text-xs text-muted-foreground">
                                      Due: {format(new Date(task.dueDate), "MMM dd, yyyy")}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-muted-foreground">
                                  Assigned to: {task.assignedTo}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                {/* Projects Tab */}
                <TabsContent value="projects" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-semibold">All Projects ({allProjects.length})</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {allProjects.map((project) => (
                        <Card key={project.id}>
                          <CardContent className="p-4">
                            <div className="flex items-start space-x-3">
                              {project.imageUrl && (
                                <img 
                                  src={project.imageUrl} 
                                  alt={project.title}
                                  className="w-16 h-16 rounded-lg object-cover"
                                />
                              )}
                              <div className="flex-1">
                                <h4 className="font-semibold">{project.title}</h4>
                                <p className="text-muted-foreground text-sm line-clamp-2">{project.description}</p>
                                <div className="flex items-center space-x-2 mt-2">
                                  <Badge variant="outline">
                                    {project.status}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">
                                    Client: {project.clientName || "Internal"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                {/* Client Requests Tab */}
                <TabsContent value="clients" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-semibold">Client Requests ({allClientRequests.length})</h3>
                    </div>
                    
                    <div className="space-y-4">
                      {allClientRequests.map((request) => (
                        <Card key={request.id}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-semibold">{request.name}</h4>
                                <p className="text-muted-foreground text-sm">{request.email}</p>
                                <p className="text-sm mt-1">{request.message}</p>
                                <div className="flex items-center space-x-2 mt-2">
                                  <Badge variant="outline">
                                    {request.projectType || "General"}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">
                                    Budget: ${request.budget ?? "N/A"}
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="text-xs text-muted-foreground">
                                  {request.createdAt
                                    ? format(new Date(request.createdAt), "MMM dd, yyyy")
                                    : "Date unavailable"}
                                </span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                {/* Advanced Features Tab */}
                <TabsContent value="advanced" className="mt-6">
                  <div className="space-y-6">
                    <h3 className="text-xl font-semibold">Advanced Features Overview</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {/* Time Tracking Stats */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center">
                            <Clock className="h-5 w-5 mr-2" />
                            Time Tracking
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">
                              Total Entries: {timeEntries.length}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Total Hours: {totalTrackedHours.toFixed(1)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Total Revenue: ${totalTrackedRevenue.toFixed(2)}
                            </p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Invoices Stats */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center">
                            <DollarSign className="h-5 w-5 mr-2" />
                            Invoices
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">
                              Total Invoices: {invoices.length}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Total Amount: ${totalInvoiceAmount.toFixed(2)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Pending: {pendingInvoiceCount}
                            </p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Knowledge Base Stats */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center">
                            <BookOpen className="h-5 w-5 mr-2" />
                            Knowledge Base
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">
                              Total Articles: {knowledgeArticles.length}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Public Articles: {publicArticlesCount}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Total Views: {totalArticleViews}
                            </p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Meetings Stats */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center">
                            <Calendar className="h-5 w-5 mr-2" />
                            Team Calendar
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">
                              Total Meetings: {meetings.length}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              This Week: {meetingsThisWeek}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Upcoming: {upcomingMeetings}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
