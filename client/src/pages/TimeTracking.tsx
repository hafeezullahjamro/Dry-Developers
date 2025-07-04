import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Play, Pause, Square, Clock, DollarSign } from "lucide-react";

export default function TimeTracking() {
  const [isTracking, setIsTracking] = useState(false);
  const [currentEntry, setCurrentEntry] = useState<any>(null);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [description, setDescription] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: timeEntries = [], isLoading } = useQuery({
    queryKey: ["/api/time-entries"],
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ["/api/developer/tasks"],
  });

  const createEntryMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("/api/time-entries", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries"] });
      toast({ title: "Time entry saved successfully" });
    },
  });

  const startTracking = () => {
    const now = new Date();
    setIsTracking(true);
    setStartTime(now);
    setCurrentEntry({
      startTime: now,
      description: description || "Working on task",
    });
  };

  const stopTracking = () => {
    if (startTime) {
      const endTime = new Date();
      const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 60000); // minutes

      createEntryMutation.mutate({
        description,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        duration,
      });

      setIsTracking(false);
      setStartTime(null);
      setCurrentEntry(null);
      setDescription("");
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getCurrentDuration = () => {
    if (!startTime) return "0m";
    const now = new Date();
    const duration = Math.floor((now.getTime() - startTime.getTime()) / 60000);
    return formatDuration(duration);
  };

  const todaysEntries = timeEntries.filter((entry: any) => {
    const entryDate = new Date(entry.createdAt).toDateString();
    const today = new Date().toDateString();
    return entryDate === today;
  });

  const totalToday = todaysEntries.reduce((sum: number, entry: any) => sum + (entry.duration || 0), 0);
  const totalEarningsToday = todaysEntries.reduce((sum: number, entry: any) => sum + (entry.totalAmount || 0), 0);

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Time Tracking</h1>
            <p className="text-muted-foreground">Track your work time and manage productivity</p>
          </div>
        </div>

        {/* Active Timer */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Current Session
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="text-4xl font-mono font-bold text-primary">
                  {isTracking ? getCurrentDuration() : "00:00"}
                </div>
                <div className="flex gap-2">
                  {!isTracking ? (
                    <Button onClick={startTracking} className="gap-2">
                      <Play className="h-4 w-4" />
                      Start Timer
                    </Button>
                  ) : (
                    <Button onClick={stopTracking} variant="destructive" className="gap-2">
                      <Square className="h-4 w-4" />
                      Stop Timer
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What are you working on?"
                    disabled={isTracking}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Today's Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Today's Hours</p>
                  <p className="text-2xl font-bold">{formatDuration(totalToday)}</p>
                </div>
                <Clock className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Today's Earnings</p>
                  <p className="text-2xl font-bold">${totalEarningsToday.toFixed(2)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-secondary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Entries Today</p>
                  <p className="text-2xl font-bold">{todaysEntries.length}</p>
                </div>
                <Badge variant="outline" className="text-lg px-3 py-1">
                  {todaysEntries.length}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Time Entries */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Time Entries</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : timeEntries.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No time entries yet. Start tracking your first session!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {timeEntries.slice(0, 10).map((entry: any) => (
                  <div key={entry.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{entry.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(entry.startTime).toLocaleDateString()} • 
                        {new Date(entry.startTime).toLocaleTimeString()} - 
                        {entry.endTime ? new Date(entry.endTime).toLocaleTimeString() : "Ongoing"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatDuration(entry.duration || 0)}</p>
                      {entry.totalAmount && (
                        <p className="text-sm text-muted-foreground">${entry.totalAmount}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}