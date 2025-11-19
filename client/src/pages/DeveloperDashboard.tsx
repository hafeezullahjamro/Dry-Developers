import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Notification, Task } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";

export { default } from "./PersonalizedDeveloperDashboard";

function DeveloperDashboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [submissionData, setSubmissionData] = useState({
    progress: 0,
    submissionUrl: "",
    status: "in_progress",
  });

  const { data: tasks = [], error: tasksError } = useQuery<Task[]>({
    queryKey: ["/api/developer/tasks"],
    enabled: !!user,
  });

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["/api/developer/notifications"],
    enabled: !!user,
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ taskId, data }: { taskId: number; data: Partial<Task> }) => {
      await apiRequest(`/api/developer/task/${taskId}`, {
        method: "PATCH",
        data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/developer/tasks"] });
      toast({
        title: "Success",
        description: "Task updated successfully",
      });
      setSelectedTask(null);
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
        description: "Failed to update task",
        variant: "destructive",
      });
    },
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

  const userTasks = tasks;
  const userNotifications = notifications;

  const handleTaskSubmission = () => {
    if (!selectedTask) return;

    updateTaskMutation.mutate({
      taskId: selectedTask.id,
      data: submissionData,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500/20 text-yellow-500";
      case "in_progress":
        return "bg-primary/20 text-primary";
      case "submitted":
        return "bg-blue-500/20 text-blue-400";
      case "completed":
        return "bg-secondary/20 text-secondary";
      case "rejected":
        return "bg-red-500/20 text-red-400";
      default:
        return "bg-gray-500/20 text-gray-400";
    }
  };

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
                <h1 className="text-2xl font-bold">Developer Dashboard</h1>
                <p className="text-gray-400">{user.firstName} {user.lastName}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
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
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Tasks List */}
          <div className="lg:col-span-2">
            <Card className="bg-dark-light border-gray-700">
              <CardHeader>
                <CardTitle className="text-xl font-semibold">My Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                {userTasks.length === 0 ? (
                  <div className="text-center py-8">
                    <i className="fas fa-tasks text-4xl text-gray-600 mb-4"></i>
                    <p className="text-gray-400">No tasks assigned yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userTasks.map((task: any) => (
                      <div 
                        key={task.id} 
                        className={`bg-dark rounded-lg p-4 cursor-pointer transition-colors ${
                          selectedTask?.id === task.id ? "border-2 border-primary" : "border border-gray-700"
                        }`}
                        onClick={() => setSelectedTask(task)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{task.title}</h3>
                          <Badge className={getStatusColor(task.status)}>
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
                        {task.payment && (
                          <div className="mt-2 text-sm text-secondary">
                            Payment: ${task.payment}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Task Details & Submission */}
          <div className="space-y-6">
            
            {selectedTask ? (
              <Card className="bg-dark-light border-gray-700">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Task Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">{selectedTask.title}</h3>
                    <p className="text-gray-400 text-sm">{selectedTask.description}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Progress (%)</label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={submissionData.progress}
                      onChange={(e) => setSubmissionData({
                        ...submissionData,
                        progress: parseInt(e.target.value) || 0
                      })}
                      className="bg-dark border-gray-600"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Submission URL</label>
                    <Input
                      type="url"
                      placeholder="https://github.com/..."
                      value={submissionData.submissionUrl}
                      onChange={(e) => setSubmissionData({
                        ...submissionData,
                        submissionUrl: e.target.value
                      })}
                      className="bg-dark border-gray-600"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Status</label>
                    <select
                      value={submissionData.status}
                      onChange={(e) => setSubmissionData({
                        ...submissionData,
                        status: e.target.value
                      })}
                      className="w-full bg-dark border border-gray-600 rounded-lg px-3 py-2 text-white"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="submitted">Submitted</option>
                    </select>
                  </div>

                  <Button
                    onClick={handleTaskSubmission}
                    disabled={updateTaskMutation.isPending}
                    className="w-full"
                  >
                    {updateTaskMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Updating...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-upload mr-2"></i>
                        Update Task
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-dark-light border-gray-700">
                <CardContent className="p-6 text-center">
                  <i className="fas fa-mouse-pointer text-4xl text-gray-600 mb-4"></i>
                  <p className="text-gray-400">Select a task to view details and update progress</p>
                </CardContent>
              </Card>
            )}

            {/* Notifications */}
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
                    {userNotifications.slice(0, 5).map((notification) => (
                      <div key={notification.id} className="flex items-start space-x-3">
                        <div className={`w-2 h-2 rounded-full mt-2 ${
                          notification.type === "success" ? "bg-secondary" :
                          notification.type === "error" ? "bg-red-500" :
                          "bg-primary"
                        }`}></div>
                        <div>
                          <p className="text-sm">{notification.title}</p>
                          <p className="text-xs text-gray-400">
                            {notification.createdAt
                              ? new Date(notification.createdAt).toLocaleDateString()
                              : ""}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
