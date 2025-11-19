import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Project } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Play, Pause, Square, Clock, DollarSign, Calendar } from "lucide-react";
import { format, formatDuration, intervalToDuration } from "date-fns";

interface TimeEntry {
  id: number;
  description: string;
  startTime: string;
  endTime?: string;
  totalHours: number;
  hourlyRate: number;
  totalAmount: number;
  projectId?: number;
  isApproved: boolean;
  createdAt: string;
}

type RunningEntry = {
  description: string;
  startTime: string;
  hourlyRate: number;
  projectId?: number;
};

type CreateTimeEntryPayload = RunningEntry & {
  endTime: string;
  totalHours: number;
  totalAmount: number;
};

export default function TimeTracking() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [currentEntry, setCurrentEntry] = useState<RunningEntry | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [newEntry, setNewEntry] = useState({
    description: "",
    hourlyRate: 50,
    projectId: undefined as number | undefined,
  });

  const { data: timeEntries = [], isLoading } = useQuery<TimeEntry[]>({
    queryKey: ["/api/time-entries"],
    enabled: !!user,
  });

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
    enabled: !!user,
  });

  const createTimeEntryMutation = useMutation({
    mutationFn: async (data: CreateTimeEntryPayload) => {
      return await apiRequest("/api/time-entries", {
        method: "POST",
        data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries"] });
      toast({
        title: "Success",
        description: "Time entry created successfully",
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
        description: "Failed to create time entry",
        variant: "destructive",
      });
    },
  });

  const updateTimeEntryMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<TimeEntry> }) => {
      return await apiRequest(`/api/time-entries/${id}`, {
        method: "PATCH",
        data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries"] });
      toast({
        title: "Success",
        description: "Time entry updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update time entry",
        variant: "destructive",
      });
    },
  });

  // Timer functionality
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning && currentEntry) {
      interval = setInterval(() => {
        const startTime = new Date(currentEntry.startTime);
        const now = new Date();
        setElapsedTime(Math.floor((now.getTime() - startTime.getTime()) / 1000));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, currentEntry]);

  const startTimer = () => {
    if (!newEntry.description.trim()) {
      toast({
        title: "Error",
        description: "Please enter a description for your work",
        variant: "destructive",
      });
      return;
    }

    const startTime = new Date().toISOString();
    setCurrentEntry({
      description: newEntry.description,
      startTime,
      hourlyRate: newEntry.hourlyRate,
      projectId: newEntry.projectId,
    });
    setIsTimerRunning(true);
    setElapsedTime(0);
  };

  const stopTimer = () => {
    if (!currentEntry) return;

    const endTime = new Date().toISOString();
    const totalHours = elapsedTime / 3600;
    const totalAmount = totalHours * currentEntry.hourlyRate;

    createTimeEntryMutation.mutate({
      ...currentEntry,
      endTime,
      totalHours: Math.round(totalHours * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100,
    });

    setCurrentEntry(null);
    setIsTimerRunning(false);
    setElapsedTime(0);
    setNewEntry({ description: "", hourlyRate: 50, projectId: undefined });
  };

  const pauseTimer = () => {
    setIsTimerRunning(false);
  };

  const resumeTimer = () => {
    setIsTimerRunning(true);
  };

  const formatTime = (seconds: number) => {
    const duration = intervalToDuration({ start: 0, end: seconds * 1000 });
    return formatDuration(duration, { format: ['hours', 'minutes', 'seconds'] });
  };

  const totalEarnings = timeEntries
    .filter(entry => entry.isApproved)
    .reduce((sum, entry) => sum + entry.totalAmount, 0);

  const pendingEarnings = timeEntries
    .filter(entry => !entry.isApproved)
    .reduce((sum, entry) => sum + entry.totalAmount, 0);

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-48 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Time Tracking</h1>
          <p className="text-muted-foreground">Track your work hours and earnings</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalEarnings.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Approved time entries</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Earnings</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${pendingEarnings.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Awaiting approval</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {timeEntries
                .filter(entry => {
                  const entryDate = new Date(entry.createdAt);
                  const now = new Date();
                  return entryDate.getMonth() === now.getMonth() && 
                         entryDate.getFullYear() === now.getFullYear();
                })
                .reduce((sum, entry) => sum + entry.totalHours, 0)
                .toFixed(1)}h
            </div>
            <p className="text-xs text-muted-foreground">Hours logged</p>
          </CardContent>
        </Card>
      </div>

      {/* Timer Section */}
      <Card>
        <CardHeader>
          <CardTitle>Time Tracker</CardTitle>
          <CardDescription>Start tracking your work time</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isTimerRunning && !currentEntry && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Task Description</label>
                <Textarea
                  placeholder="What are you working on?"
                  value={newEntry.description}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Hourly Rate ($)</label>
                  <Input
                    type="number"
                    value={newEntry.hourlyRate}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, hourlyRate: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Project (Optional)</label>
                  <select
                    className="w-full p-2 border rounded-md"
                    value={newEntry.projectId || ""}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, projectId: e.target.value ? parseInt(e.target.value) : undefined }))}
                  >
                    <option value="">Select a project</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <Button onClick={startTimer} className="w-full">
                <Play className="h-4 w-4 mr-2" />
                Start Timer
              </Button>
            </div>
          )}

          {currentEntry && (
            <div className="text-center space-y-4">
              <div className="text-4xl font-mono font-bold text-primary">
                {formatTime(elapsedTime)}
              </div>
              <p className="text-muted-foreground">{currentEntry.description}</p>
              <p className="text-sm text-muted-foreground">
                Rate: ${currentEntry.hourlyRate}/hour • 
                Estimated: ${((elapsedTime / 3600) * currentEntry.hourlyRate).toFixed(2)}
              </p>
              <div className="flex gap-2 justify-center">
                {isTimerRunning ? (
                  <Button onClick={pauseTimer} variant="outline">
                    <Pause className="h-4 w-4 mr-2" />
                    Pause
                  </Button>
                ) : (
                  <Button onClick={resumeTimer} variant="outline">
                    <Play className="h-4 w-4 mr-2" />
                    Resume
                  </Button>
                )}
                <Button onClick={stopTimer} variant="destructive">
                  <Square className="h-4 w-4 mr-2" />
                  Stop & Save
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Time Entries History */}
      <Card>
        <CardHeader>
          <CardTitle>Time Entries</CardTitle>
          <CardDescription>Your work history and earnings</CardDescription>
        </CardHeader>
        <CardContent>
          {timeEntries.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No time entries yet. Start tracking your work!
            </p>
          ) : (
            <div className="space-y-4">
              {timeEntries.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <h3 className="font-medium">{entry.description}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{format(new Date(entry.createdAt), "MMM d, yyyy")}</span>
                      <span>{entry.totalHours.toFixed(2)} hours</span>
                      <span>${entry.hourlyRate}/hour</span>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="font-medium">${entry.totalAmount.toFixed(2)}</div>
                    <Badge variant={entry.isApproved ? "default" : "secondary"}>
                      {entry.isApproved ? "Approved" : "Pending"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
