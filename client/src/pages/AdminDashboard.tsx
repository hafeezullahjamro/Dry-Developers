import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [newTaskData, setNewTaskData] = useState({
    title: "",
    description: "",
    assignedTo: "",
    dueDate: "",
    payment: "",
    priority: "medium",
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
    enabled: !!user && user.role === "admin",
  });

  const { data: developers } = useQuery({
    queryKey: ["/api/admin/developers"],
    enabled: !!user && user.role === "admin",
  });

  const { data: tasks } = useQuery({
    queryKey: ["/api/admin/tasks"],
    enabled: !!user && user.role === "admin",
  });

  const { data: clientRequests } = useQuery({
    queryKey: ["/api/admin/client-requests"],
    enabled: !!user && user.role === "admin",
  });

  const { data: projects } = useQuery({
    queryKey: ["/api/admin/projects"],
    enabled: !!user && user.role === "admin",
  });

  const updateDeveloperStatusMutation = useMutation({
    mutationFn: async ({ developerId, status }: { developerId: string; status: string }) => {
      await apiRequest(`/api/admin/developer/${developerId}/status`, "PATCH", { status });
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
    mutationFn: async (taskData: any) => {
      await apiRequest("/api/admin/task", "POST", taskData);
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
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return null;
  }

  const approvedDevelopers = developers?.approved || [];
  const pendingDevelopers = developers?.pending || [];
  const allTasks = tasks || [];
  const allClientRequests = clientRequests || [];
  const allProjects = projects || [];

  const handleCreateTask = () => {
    if (!newTaskData.title || !newTaskData.description || !newTaskData.assignedTo) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    createTaskMutation.mutate({
      ...newTaskData,
      payment: parseFloat(newTaskData.payment) || 0,
      dueDate: newTaskData.dueDate ? new Date(newTaskData.dueDate) : null,
    });
  };

  return (
    <div className="min-h-screen bg-dark">
      {/* Header */}
      <div className="bg-dark-light border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Admin Dashboard</h1>
              <p className="text-gray-400">Manage your software house operations</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="bg-dark rounded-lg px-4 py-2">
                <span className="text-sm text-gray-400">Total Revenue: </span>
                <span className="text-lg font-semibold text-secondary">
                  ${stats?.totalRevenue || 0}
                </span>
              </div>
              <Button 
                onClick={() => window.location.href = "/"}
                variant="outline"
                size="sm"
              >
                <i className="fas fa-home mr-2"></i>
                Home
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card className="bg-dark-light border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Projects</p>
                  <p className="text-2xl font-bold text-primary">{stats?.totalProjects || 0}</p>
                </div>
                <i className="fas fa-project-diagram text-2xl text-primary/50"></i>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-dark-light border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Active Developers</p>
                  <p className="text-2xl font-bold text-secondary">{stats?.activeDevelopers || 0}</p>
                </div>
                <i className="fas fa-users text-2xl text-secondary/50"></i>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-dark-light border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Pending Tasks</p>
                  <p className="text-2xl font-bold text-accent">{stats?.pendingTasks || 0}</p>
                </div>
                <i className="fas fa-clock text-2xl text-accent/50"></i>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-dark-light border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Client Requests</p>
                  <p className="text-2xl font-bold text-red-500">{stats?.clientRequests || 0}</p>
                </div>
                <i className="fas fa-envelope text-2xl text-red-500/50"></i>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-dark-light border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">This Month</p>
                  <p className="text-2xl font-bold text-green-500">${stats?.totalRevenue || 0}</p>
                </div>
                <i className="fas fa-dollar-sign text-2xl text-green-500/50"></i>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Admin Tabs */}
        <Card className="bg-dark-light border-gray-700">
          <CardContent className="p-6">
            <Tabs defaultValue="developers" className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-dark">
                <TabsTrigger value="developers">Developers</TabsTrigger>
                <TabsTrigger value="tasks">Tasks</TabsTrigger>
                <TabsTrigger value="projects">Projects</TabsTrigger>
                <TabsTrigger value="clients">Client Requests</TabsTrigger>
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
                      <h4 className="text-lg font-medium mb-4 text-yellow-500">Pending Approval</h4>
                      <div className="space-y-4">
                        {pendingDevelopers.map((dev: any) => (
                          <div key={dev.id} className="bg-dark rounded-lg p-4 flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <img 
                                src={dev.profileImageUrl || "https://via.placeholder.com/48x48"} 
                                alt="Profile" 
                                className="w-12 h-12 rounded-full object-cover"
                              />
                              <div>
                                <h4 className="font-semibold">{dev.firstName} {dev.lastName}</h4>
                                <p className="text-gray-400 text-sm">{dev.email}</p>
                                <p className="text-gray-400 text-sm">{dev.position}</p>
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
                                <i className="fas fa-check mr-1"></i>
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
                                <i className="fas fa-times mr-1"></i>
                                Reject
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Approved Developers */}
                  <div>
                    <h4 className="text-lg font-medium mb-4 text-secondary">Approved Developers</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {approvedDevelopers.map((dev: any) => (
                        <div key={dev.id} className="bg-dark rounded-lg p-4">
                          <div className="flex items-center space-x-4">
                            <img 
                              src={dev.profileImageUrl || "https://via.placeholder.com/48x48"} 
                              alt="Profile" 
                              className="w-12 h-12 rounded-full object-cover"
                            />
                            <div className="flex-1">
                              <h4 className="font-semibold">{dev.firstName} {dev.lastName}</h4>
                              <p className="text-gray-400 text-sm">{dev.position}</p>
                              <div className="flex items-center space-x-2 mt-1">
                                <Badge className="bg-green-500/20 text-green-400">Active</Badge>
                                <span className="text-yellow-500 text-sm">
                                  <i className="fas fa-star mr-1"></i>
                                  {dev.rating || "0.0"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Tasks Tab */}
              <TabsContent value="tasks" className="mt-6">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold">Task Management</h3>
                  </div>

                  {/* Create New Task */}
                  <Card className="bg-dark border-gray-700">
                    <CardHeader>
                      <CardTitle>Create New Task</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Task Title</label>
                          <Input
                            value={newTaskData.title}
                            onChange={(e) => setNewTaskData({ ...newTaskData, title: e.target.value })}
                            placeholder="Enter task title"
                            className="bg-dark-light border-gray-600"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Assign to Developer</label>
                          <select
                            value={newTaskData.assignedTo}
                            onChange={(e) => setNewTaskData({ ...newTaskData, assignedTo: e.target.value })}
                            className="w-full bg-dark-light border border-gray-600 rounded-lg px-3 py-2 text-white"
                          >
                            <option value="">Select Developer</option>
                            {approvedDevelopers.map((dev: any) => (
                              <option key={dev.id} value={dev.id}>
                                {dev.firstName} {dev.lastName}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">Description</label>
                        <Textarea
                          value={newTaskData.description}
                          onChange={(e) => setNewTaskData({ ...newTaskData, description: e.target.value })}
                          placeholder="Enter task description"
                          className="bg-dark-light border-gray-600"
                          rows={3}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Due Date</label>
                          <Input
                            type="date"
                            value={newTaskData.dueDate}
                            onChange={(e) => setNewTaskData({ ...newTaskData, dueDate: e.target.value })}
                            className="bg-dark-light border-gray-600"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Payment ($)</label>
                          <Input
                            type="number"
                            value={newTaskData.payment}
                            onChange={(e) => setNewTaskData({ ...newTaskData, payment: e.target.value })}
                            placeholder="0.00"
                            className="bg-dark-light border-gray-600"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Priority</label>
                          <select
                            value={newTaskData.priority}
                            onChange={(e) => setNewTaskData({ ...newTaskData, priority: e.target.value })}
                            className="w-full bg-dark-light border border-gray-600 rounded-lg px-3 py-2 text-white"
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                        </div>
                      </div>

                      <Button 
                        onClick={handleCreateTask}
                        disabled={createTaskMutation.isPending}
                        className="w-full"
                      >
                        {createTaskMutation.isPending ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Creating...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-plus mr-2"></i>
                            Create Task
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Existing Tasks */}
                  <div>
                    <h4 className="text-lg font-medium mb-4">All Tasks</h4>
                    <div className="space-y-4">
                      {allTasks.map((task: any) => (
                        <div key={task.id} className="bg-dark rounded-lg p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-semibold">{task.title}</h4>
                              <p className="text-gray-400 text-sm">
                                Assigned to: {task.assignedTo ? 
                                  approvedDevelopers.find((dev: any) => dev.id === task.assignedTo)?.firstName + " " +
                                  approvedDevelopers.find((dev: any) => dev.id === task.assignedTo)?.lastName : 
                                  "Unassigned"
                                }
                              </p>
                              <p className="text-gray-400 text-sm">
                                Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No deadline"}
                              </p>
                            </div>
                            <div className="flex items-center space-x-3">
                              <Badge className={
                                task.status === "completed" ? "bg-secondary/20 text-secondary" :
                                task.status === "in_progress" ? "bg-primary/20 text-primary" :
                                "bg-yellow-500/20 text-yellow-500"
                              }>
                                {task.status.replace("_", " ")}
                              </Badge>
                              <span className="text-sm text-accent">${task.payment || 0}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Projects Tab */}
              <TabsContent value="projects" className="mt-6">
                <div>
                  <h3 className="text-xl font-semibold mb-6">Project Portfolio Management</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {allProjects.map((project: any) => (
                      <Card key={project.id} className="bg-dark border-gray-700">
                        <CardContent className="p-6">
                          <h4 className="font-semibold mb-2">{project.title}</h4>
                          <p className="text-gray-400 text-sm mb-4">{project.description}</p>
                          <div className="flex justify-between items-center">
                            <Badge className={project.isPublic ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}>
                              {project.isPublic ? "Public" : "Private"}
                            </Badge>
                            <Button size="sm" variant="outline">
                              Edit
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </TabsContent>

              {/* Client Requests Tab */}
              <TabsContent value="clients" className="mt-6">
                <div>
                  <h3 className="text-xl font-semibold mb-6">Client Project Requests</h3>
                  <div className="space-y-4">
                    {allClientRequests.map((request: any) => (
                      <Card key={request.id} className="bg-dark border-gray-700">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-semibold">{request.name}</h4>
                              <p className="text-gray-400 text-sm">From: {request.email}</p>
                              <p className="text-gray-400 text-sm">Budget: {request.budget}</p>
                              <p className="text-gray-300 text-sm mt-2">{request.description}</p>
                            </div>
                            <div className="flex space-x-2">
                              <Button size="sm" className="bg-secondary hover:bg-secondary/80">
                                Accept
                              </Button>
                              <Button size="sm" variant="destructive">
                                Decline
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
