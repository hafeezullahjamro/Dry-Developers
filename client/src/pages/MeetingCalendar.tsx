import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Meeting, Project } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Calendar, 
  Plus, 
  Video, 
  Users, 
  Clock,
  MapPin,
  Filter
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type MeetingFormState = {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  meetingUrl: string;
  location: string;
  type: string;
  projectId: string;
  attendees: string;
};

const toDateValue = (value: string | Date | null | undefined) => {
  if (!value) return null;
  return value instanceof Date ? value : new Date(value);
};

const getMeetingTypeValue = (type?: string | null) => (type ? type : "meeting");

export default function MeetingCalendar() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [typeFilter, setTypeFilter] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newMeeting, setNewMeeting] = useState<MeetingFormState>({
    title: "",
    description: "",
    startTime: "",
    endTime: "",
    meetingUrl: "",
    location: "",
    type: "meeting",
    projectId: "",
    attendees: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: meetings = [], isLoading } = useQuery<Meeting[]>({
    queryKey: ["/api/meetings"],
  });

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/admin/projects"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: MeetingFormState) => {
      return apiRequest("/api/meetings", {
        method: "POST",
        data: {
          ...data,
          projectId: data.projectId ? parseInt(data.projectId) : null,
          attendees: data.attendees.split(",").map((email: string) => email.trim()).filter(Boolean),
        },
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
        location: "",
        type: "meeting",
        projectId: "",
        attendees: "",
      });
      toast({ title: "Meeting scheduled successfully" });
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(newMeeting);
  };

  const getMeetingTypeColor = (type: string) => {
    switch (type) {
      case "meeting": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "standup": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "review": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "planning": return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
    }
  };

  const getMeetingTypeIcon = (type: string) => {
    switch (type) {
      case "standup": return <Users className="h-4 w-4" />;
      case "review": return <Filter className="h-4 w-4" />;
      case "planning": return <Calendar className="h-4 w-4" />;
      default: return <Video className="h-4 w-4" />;
    }
  };

  const filteredMeetings = meetings.filter((meeting) => {
    const meetingStart = toDateValue(meeting.startTime);
    if (!meetingStart) return false;
    const meetingDate = meetingStart.toISOString().split("T")[0];
    const matchesDate = !selectedDate || meetingDate === selectedDate;
    const matchesType = typeFilter === "all" || getMeetingTypeValue(meeting.type) === typeFilter;
    return matchesDate && matchesType;
  });

  const todaysMeetings = meetings.filter((meeting) => {
    const meetingStart = toDateValue(meeting.startTime);
    if (!meetingStart) return false;
    const today = new Date().toISOString().split("T")[0];
    return meetingStart.toISOString().split("T")[0] === today;
  });

  const upcomingMeetings = meetings
    .filter((meeting) => {
      const meetingStart = toDateValue(meeting.startTime);
      return meetingStart ? meetingStart > new Date() : false;
    })
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Team Calendar</h1>
            <p className="text-muted-foreground">Schedule and manage team meetings</p>
          </div>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Schedule Meeting
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Schedule New Meeting</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Meeting Title</label>
                  <Input
                    value={newMeeting.title}
                    onChange={(e) => setNewMeeting({ ...newMeeting, title: e.target.value })}
                    placeholder="Weekly standup, Project review..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Meeting Type</label>
                  <Select
                    value={newMeeting.type}
                    onValueChange={(value) => setNewMeeting({ ...newMeeting, type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="meeting">General Meeting</SelectItem>
                      <SelectItem value="standup">Daily Standup</SelectItem>
                      <SelectItem value="review">Code Review</SelectItem>
                      <SelectItem value="planning">Sprint Planning</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Start Time</label>
                    <Input
                      type="datetime-local"
                      value={newMeeting.startTime}
                      onChange={(e) => setNewMeeting({ ...newMeeting, startTime: e.target.value })}
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">End Time</label>
                    <Input
                      type="datetime-local"
                      value={newMeeting.endTime}
                      onChange={(e) => setNewMeeting({ ...newMeeting, endTime: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Related Project (Optional)</label>
                  <Select
                    value={newMeeting.projectId}
                    onValueChange={(value) => setNewMeeting({ ...newMeeting, projectId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a project" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No project</SelectItem>
                      {projects.map((project) => (
                        <SelectItem key={project.id} value={project.id.toString()}>
                          {project.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Meeting URL</label>
                    <Input
                      value={newMeeting.meetingUrl}
                      onChange={(e) => setNewMeeting({ ...newMeeting, meetingUrl: e.target.value })}
                      placeholder="https://zoom.us/j/..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Location</label>
                    <Input
                      value={newMeeting.location}
                      onChange={(e) => setNewMeeting({ ...newMeeting, location: e.target.value })}
                      placeholder="Conference Room A, Online..."
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Attendees (Email addresses, comma-separated)</label>
                  <Textarea
                    value={newMeeting.attendees}
                    onChange={(e) => setNewMeeting({ ...newMeeting, attendees: e.target.value })}
                    placeholder="john@example.com, sarah@example.com"
                    rows={2}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <Textarea
                    value={newMeeting.description}
                    onChange={(e) => setNewMeeting({ ...newMeeting, description: e.target.value })}
                    placeholder="Meeting agenda and details"
                    rows={3}
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending}>
                    Schedule Meeting
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Today's Meetings</p>
                  <p className="text-2xl font-bold">{todaysMeetings.length}</p>
                </div>
                <Calendar className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">This Week</p>
                  <p className="text-2xl font-bold">{meetings.length}</p>
                </div>
                <Clock className="h-8 w-8 text-secondary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Upcoming</p>
                  <p className="text-2xl font-bold">{upcomingMeetings.length}</p>
                </div>
                <Users className="h-8 w-8 text-accent" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Calendar View */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Meeting Schedule</CardTitle>
                  <div className="flex gap-2">
                    <Input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-auto"
                    />
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="meeting">General</SelectItem>
                        <SelectItem value="standup">Standup</SelectItem>
                        <SelectItem value="review">Review</SelectItem>
                        <SelectItem value="planning">Planning</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : filteredMeetings.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No meetings scheduled for this date</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredMeetings.map((meeting) => {
                      const meetingType = getMeetingTypeValue(meeting.type);
                      const startTime = toDateValue(meeting.startTime);
                      const endTime = toDateValue(meeting.endTime);
                      return (
                      <div key={meeting.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold">{meeting.title}</h3>
                              <Badge className={getMeetingTypeColor(meetingType)}>
                                <span className="flex items-center gap-1">
                                  {getMeetingTypeIcon(meetingType)}
                                  {meetingType}
                                </span>
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground mb-2">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {startTime?.toLocaleTimeString() ?? "N/A"} - {endTime?.toLocaleTimeString() ?? "N/A"}
                              </div>
                              
                              {meeting.location && (
                                <div className="flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  {meeting.location}
                                </div>
                              )}
                            </div>
                            
                            {meeting.description && (
                              <p className="text-sm text-muted-foreground mb-2">{meeting.description}</p>
                            )}
                            
                            {meeting.attendees && meeting.attendees.length > 0 && (
                              <div className="flex items-center gap-1 text-sm">
                                <Users className="h-3 w-3" />
                                <span className="text-muted-foreground">
                                  {meeting.attendees.length} attendee{meeting.attendees.length !== 1 ? 's' : ''}
                                </span>
                              </div>
                            )}
                          </div>
                          
                          <div className="flex gap-2 ml-4">
                            {meeting.meetingUrl && (
                              <Button variant="outline" size="sm" asChild>
                                <a href={meeting.meetingUrl} target="_blank" rel="noopener noreferrer">
                                  <Video className="h-4 w-4 mr-1" />
                                  Join
                                </a>
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    )})}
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
              </CardHeader>
              <CardContent>
                {upcomingMeetings.length === 0 ? (
                  <div className="text-center py-6">
                    <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground text-sm">No upcoming meetings</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingMeetings.map((meeting) => {
                      const meetingType = getMeetingTypeValue(meeting.type);
                      const startTime = toDateValue(meeting.startTime);
                      return (
                      <div key={meeting.id} className="p-3 border rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className={getMeetingTypeColor(meetingType)}>
                            {getMeetingTypeIcon(meetingType)}
                          </Badge>
                          <span className="font-medium text-sm">{meeting.title}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {startTime?.toLocaleDateString() ?? ""} at {startTime?.toLocaleTimeString() ?? ""}
                        </p>
                        {meeting.meetingUrl && (
                          <Button variant="ghost" size="sm" className="mt-2 h-6 px-2 text-xs">
                            <Video className="h-3 w-3 mr-1" />
                            Join
                          </Button>
                        )}
                      </div>
                    )})}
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
