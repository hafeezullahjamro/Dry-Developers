import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Meeting as MeetingRecord, Project } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { AdminDevelopersResponse } from "@/types/api";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Calendar, Plus, Video, Users, Clock, Edit, Trash2 } from "lucide-react";
import { format, startOfWeek, endOfWeek, addDays, isSameDay } from "date-fns";

type Meeting = MeetingRecord & {
  attendees: string[];
};

type MeetingFormState = {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  meetingUrl: string;
  projectId?: number;
  attendees: string[];
};

type EditingMeetingState = MeetingFormState & {
  id: number;
};

const toDateValue = (value: string | Date | null | undefined) => {
  if (!value) {
    return null;
  }
  return value instanceof Date ? value : new Date(value);
};

const toInputDateTime = (value: string | Date | null | undefined) => {
  const dateValue = toDateValue(value);
  if (!dateValue) {
    return "";
  }
  const offset = dateValue.getTimezoneOffset();
  const localDate = new Date(dateValue.getTime() - offset * 60000);
  return localDate.toISOString().slice(0, 16);
};

const formatDateLabel = (value: string | Date | null | undefined, pattern: string) => {
  const dateValue = toDateValue(value);
  return dateValue ? format(dateValue, pattern) : "N/A";
};

const mapMeetingToFormState = (meeting: Meeting): EditingMeetingState => ({
  id: meeting.id,
  title: meeting.title,
  description: meeting.description ?? "",
  startTime: toInputDateTime(meeting.startTime),
  endTime: toInputDateTime(meeting.endTime),
  meetingUrl: meeting.meetingUrl ?? "",
  projectId: meeting.projectId ?? undefined,
  attendees: meeting.attendees ?? [],
});

const meetingTypes = [
  "Team Standup",
  "Project Review", 
  "Client Meeting",
  "Planning Session",
  "Code Review",
  "Training",
  "One-on-One",
  "All Hands"
];

export default function TeamCalendar() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<EditingMeetingState | null>(null);
  const [viewMode, setViewMode] = useState<"week" | "day">("week");
  const [newMeeting, setNewMeeting] = useState<MeetingFormState>({
    title: "",
    description: "",
    startTime: "",
    endTime: "",
    meetingUrl: "",
    projectId: undefined as number | undefined,
    attendees: [] as string[],
  });

  const { data: meetings = [], isLoading } = useQuery<Meeting[]>({
    queryKey: ["/api/meetings"],
    enabled: !!user,
  });

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
    enabled: !!user,
  });

  const { data: developers } = useQuery<AdminDevelopersResponse>({
    queryKey: ["/api/admin/developers"],
    enabled: !!user,
  });

  const createMeetingMutation = useMutation({
    mutationFn: async (data: MeetingFormState) => {
      return await apiRequest("/api/meetings", {
        method: "POST",
        data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meetings"] });
      setIsCreateDialogOpen(false);
      setNewMeeting({
        title: "",
        description: "",
        startTime: "",
        endTime: "",
        meetingUrl: "",
        projectId: undefined,
        attendees: [],
      });
      toast({
        title: "Success",
        description: "Meeting created successfully",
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
        description: "Failed to create meeting",
        variant: "destructive",
      });
    },
  });

  const updateMeetingMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<MeetingFormState> }) => {
      return await apiRequest(`/api/meetings/${id}`, {
        method: "PATCH",
        data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meetings"] });
      setEditingMeeting(null);
      toast({
        title: "Success",
        description: "Meeting updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update meeting",
        variant: "destructive",
      });
    },
  });

  const deleteMeetingMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest(`/api/meetings/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meetings"] });
      toast({
        title: "Success",
        description: "Meeting deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete meeting",
        variant: "destructive",
      });
    },
  });

  const handleCreateMeeting = () => {
    if (!newMeeting.title.trim() || !newMeeting.startTime || !newMeeting.endTime) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    createMeetingMutation.mutate(newMeeting);
  };

  const handleUpdateMeeting = () => {
    if (!editingMeeting) return;
    const { id, ...payload } = editingMeeting;
    updateMeetingMutation.mutate({
      id,
      data: payload,
    });
  };

  const getWeekDays = () => {
    const start = startOfWeek(selectedDate, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  const getMeetingsForDate = (date: Date) => {
    return meetings
      .filter((meeting) => {
        const start = toDateValue(meeting.startTime);
        return start ? isSameDay(start, date) : false;
      })
      .sort((a, b) => {
        const startA = toDateValue(a.startTime)?.getTime() ?? 0;
        const startB = toDateValue(b.startTime)?.getTime() ?? 0;
        return startA - startB;
      });
  };

  const todaysMeetings = getMeetingsForDate(new Date());
  const upcomingMeetings = meetings
    .filter((meeting) => {
      const start = toDateValue(meeting.startTime);
      return start ? start > new Date() : false;
    })
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Team Calendar</h1>
          <p className="text-muted-foreground">Schedule and manage team meetings</p>
        </div>
        <div className="flex gap-2">
          <div className="flex border rounded-md">
            <Button
              variant={viewMode === "week" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("week")}
            >
              Week
            </Button>
            <Button
              variant={viewMode === "day" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("day")}
            >
              Day
            </Button>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Schedule Meeting
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Schedule New Meeting</DialogTitle>
                <DialogDescription>
                  Create a new team meeting or session
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Meeting Title</label>
                  <Input
                    placeholder="Weekly standup, Project review, etc."
                    value={newMeeting.title}
                    onChange={(e) => setNewMeeting(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    placeholder="Meeting agenda or description"
                    value={newMeeting.description}
                    onChange={(e) => setNewMeeting(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Start Time</label>
                    <Input
                      type="datetime-local"
                      value={newMeeting.startTime}
                      onChange={(e) => setNewMeeting(prev => ({ ...prev, startTime: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">End Time</label>
                    <Input
                      type="datetime-local"
                      value={newMeeting.endTime}
                      onChange={(e) => setNewMeeting(prev => ({ ...prev, endTime: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Meeting URL (Optional)</label>
                    <Input
                      placeholder="https://meet.google.com/..."
                      value={newMeeting.meetingUrl}
                      onChange={(e) => setNewMeeting(prev => ({ ...prev, meetingUrl: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Project (Optional)</label>
                    <select
                      className="w-full p-2 border rounded-md"
                      value={newMeeting.projectId || ""}
                      onChange={(e) => setNewMeeting(prev => ({ ...prev, projectId: e.target.value ? parseInt(e.target.value) : undefined }))}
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
                <div>
                  <label className="text-sm font-medium">Attendees</label>
                  <div className="mt-2 space-y-2">
                    {developers?.approved?.map((dev) => (
                      <div key={dev.id} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={`attendee-${dev.id}`}
                          checked={newMeeting.attendees.includes(dev.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewMeeting(prev => ({
                                ...prev,
                                attendees: [...prev.attendees, dev.id]
                              }));
                            } else {
                              setNewMeeting(prev => ({
                                ...prev,
                                attendees: prev.attendees.filter(id => id !== dev.id)
                              }));
                            }
                          }}
                        />
                        <label htmlFor={`attendee-${dev.id}`} className="text-sm">
                          {dev.firstName} {dev.lastName} ({dev.position ?? "Team member"})
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateMeeting} disabled={createMeetingMutation.isPending}>
                  {createMeetingMutation.isPending ? "Creating..." : "Schedule Meeting"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Meetings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaysMeetings.length}</div>
            <p className="text-xs text-muted-foreground">Scheduled for today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {getWeekDays().reduce((total, day) => total + getMeetingsForDate(day).length, 0)}
            </div>
            <p className="text-xs text-muted-foreground">Total meetings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{developers?.approved?.length ?? 0}</div>
            <p className="text-xs text-muted-foreground">Active developers</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar View */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>
                  {viewMode === "week" ? "Week View" : "Day View"} - {format(selectedDate, "MMM yyyy")}
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedDate(addDays(selectedDate, viewMode === "week" ? -7 : -1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedDate(new Date())}
                  >
                    Today
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedDate(addDays(selectedDate, viewMode === "week" ? 7 : 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {viewMode === "week" ? (
                <div className="grid grid-cols-7 gap-2">
                  {getWeekDays().map((day, index) => (
                    <div key={index} className="border rounded-lg p-2 min-h-32">
                      <div className="font-medium text-sm mb-2">
                        {format(day, "EEE d")}
                        {isSameDay(day, new Date()) && (
                          <Badge variant="default" className="ml-1 text-xs">Today</Badge>
                        )}
                      </div>
                      <div className="space-y-1">
                        {getMeetingsForDate(day).map((meeting) => (
                          <div
                            key={meeting.id}
                            className="text-xs p-1 bg-blue-100 dark:bg-blue-900 rounded cursor-pointer hover:bg-blue-200 dark:hover:bg-blue-800"
                            onClick={() => setEditingMeeting(mapMeetingToFormState(meeting))}
                          >
                            <div className="font-medium truncate">{meeting.title}</div>
                            <div className="text-muted-foreground">
                              {formatDateLabel(meeting.startTime, "HH:mm")}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  <h3 className="font-medium">{format(selectedDate, "EEEE, MMMM d, yyyy")}</h3>
                  {getMeetingsForDate(selectedDate).length === 0 ? (
                    <p className="text-muted-foreground py-8 text-center">No meetings scheduled for this day</p>
                  ) : (
                    getMeetingsForDate(selectedDate).map((meeting) => (
                      <div key={meeting.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h4 className="font-medium">{meeting.title}</h4>
                          <p className="text-sm text-muted-foreground">{meeting.description}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDateLabel(meeting.startTime, "HH:mm")} - {formatDateLabel(meeting.endTime, "HH:mm")}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          {meeting.meetingUrl && (
                            <Button size="sm" variant="outline" asChild>
                              <a href={meeting.meetingUrl} target="_blank" rel="noopener noreferrer">
                                <Video className="h-4 w-4 mr-1" />
                                Join
                              </a>
                            </Button>
                          )}
                          <Button size="sm" variant="outline" onClick={() => setEditingMeeting(mapMeetingToFormState(meeting))}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Meetings Sidebar */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Meetings</CardTitle>
              <CardDescription>Next scheduled meetings</CardDescription>
            </CardHeader>
            <CardContent>
              {upcomingMeetings.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No upcoming meetings</p>
              ) : (
                <div className="space-y-3">
                  {upcomingMeetings.map((meeting) => (
                    <div key={meeting.id} className="p-3 border rounded-lg">
                      <h4 className="font-medium text-sm">{meeting.title}</h4>
                      <p className="text-xs text-muted-foreground mb-2">
                        {formatDateLabel(meeting.startTime, "MMM d, HH:mm")}
                      </p>
                      <div className="flex gap-1">
                        {meeting.meetingUrl && (
                          <Button size="sm" variant="outline" className="h-7 px-2 text-xs" asChild>
                            <a href={meeting.meetingUrl} target="_blank" rel="noopener noreferrer">
                              <Video className="h-3 w-3 mr-1" />
                              Join
                            </a>
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs"
                          onClick={() => setEditingMeeting(mapMeetingToFormState(meeting))}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Edit Meeting Dialog */}
      {editingMeeting && (
        <Dialog open={!!editingMeeting} onOpenChange={() => setEditingMeeting(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Meeting</DialogTitle>
              <DialogDescription>
                Update meeting details
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Meeting Title</label>
                <Input
                  value={editingMeeting.title}
                  onChange={(e) => setEditingMeeting(prev => prev ? { ...prev, title: e.target.value } : null)}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={editingMeeting.description}
                  onChange={(e) => setEditingMeeting(prev => prev ? { ...prev, description: e.target.value } : null)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Start Time</label>
                  <Input
                    type="datetime-local"
                    value={editingMeeting.startTime}
                    onChange={(e) => setEditingMeeting(prev => prev ? { ...prev, startTime: e.target.value } : null)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">End Time</label>
                  <Input
                    type="datetime-local"
                    value={editingMeeting.endTime}
                    onChange={(e) => setEditingMeeting(prev => prev ? { ...prev, endTime: e.target.value } : null)}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Meeting URL</label>
                <Input
                  value={editingMeeting.meetingUrl || ""}
                  onChange={(e) => setEditingMeeting(prev => prev ? { ...prev, meetingUrl: e.target.value } : null)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="destructive"
                onClick={() => editingMeeting && deleteMeetingMutation.mutate(editingMeeting.id)}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
              <Button variant="outline" onClick={() => setEditingMeeting(null)}>
                Cancel
              </Button>
              <Button onClick={handleUpdateMeeting} disabled={updateMeetingMutation.isPending}>
                {updateMeetingMutation.isPending ? "Updating..." : "Update Meeting"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
