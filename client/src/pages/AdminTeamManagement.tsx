import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { User } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Users, CheckCircle, XCircle, UserPlus, Search, Filter, Trash2 } from "lucide-react";
import AdminSidebar from "@/components/AdminSidebar";
import type { AdminDevelopersResponse } from "@/types/api";

export default function AdminTeamManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const { data: developers, isLoading } = useQuery<AdminDevelopersResponse>({
    queryKey: ["/api/admin/developers"],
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

  const deleteDeveloperMutation = useMutation({
    mutationFn: async (developerId: string) => {
      return await apiRequest(`/api/admin/developer/${developerId}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/developers"] });
      toast({
        title: "Success",
        description: "Developer deleted successfully",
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
        description: "Failed to delete developer",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen bg-background">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading team data...</p>
          </div>
        </div>
      </div>
    );
  }

  const approvedDevelopers = developers?.approved ?? [];
  const pendingDevelopers = developers?.pending ?? [];

  const matchesSearch = (dev: User) => {
    const term = searchTerm.toLowerCase();
    const fullName = `${dev.firstName ?? ""} ${dev.lastName ?? ""}`.trim().toLowerCase();
    return fullName.includes(term) || dev.email?.toLowerCase().includes(term);
  };

  const filteredApproved = approvedDevelopers.filter(matchesSearch);
  const filteredPending = pendingDevelopers.filter(matchesSearch);

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <div className="bg-card border-b border-border">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Team Management</h1>
                <p className="text-muted-foreground">Manage developer accounts and team members</p>
              </div>
              
              <div className="flex items-center space-x-4">
                <Badge variant="outline">
                  {approvedDevelopers.length} Active Developers
                </Badge>
                <Badge variant="secondary">
                  {pendingDevelopers.length} Pending Approval
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Search and Filters */}
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search developers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Tabs defaultValue="pending" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="pending">Pending Approval ({pendingDevelopers.length})</TabsTrigger>
              <TabsTrigger value="approved">Active Team ({approvedDevelopers.length})</TabsTrigger>
              <TabsTrigger value="all">All Developers</TabsTrigger>
            </TabsList>

            {/* Pending Developers */}
            <TabsContent value="pending" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <UserPlus className="h-5 w-5 mr-2" />
                    Pending Developer Approvals
                  </CardTitle>
                  <CardDescription>
                    Review and approve new developer applications
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {filteredPending.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No pending developer applications</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredPending.map((dev) => (
                        <Card key={dev.id} className="p-4">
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
                                {dev.skills && dev.skills.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {dev.skills.slice(0, 3).map((skill: string, index: number) => (
                                      <Badge key={index} variant="outline" className="text-xs">
                                        {skill}
                                      </Badge>
                                    ))}
                                    {dev.skills.length > 3 && (
                                      <Badge variant="outline" className="text-xs">
                                        +{dev.skills.length - 3} more
                                      </Badge>
                                    )}
                                  </div>
                                )}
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
                                className="bg-green-600 hover:bg-green-700 text-white"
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
                                className="bg-red-600 hover:bg-red-700 text-white"
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                Reject
                              </Button>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Approved Developers */}
            <TabsContent value="approved" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="h-5 w-5 mr-2" />
                    Active Team Members
                  </CardTitle>
                  <CardDescription>
                    Current active developers on your team
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredApproved.map((dev) => (
                      <Card key={dev.id} className="p-4">
                        <div className="flex items-center space-x-3">
                          <img 
                            src={dev.profileImageUrl || "https://via.placeholder.com/40x40"} 
                            alt="Profile" 
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm text-foreground">{dev.firstName} {dev.lastName}</h4>
                            <p className="text-muted-foreground text-xs">{dev.email}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {dev.role || "Developer"}
                              </Badge>
                              {dev.rating && (
                                <Badge variant="secondary" className="text-xs">
                                  ⭐ {dev.rating}/5
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                if (confirm(`Are you sure you want to delete ${dev.firstName} ${dev.lastName}?`)) {
                                  deleteDeveloperMutation.mutate(dev.id);
                                }
                              }}
                              disabled={deleteDeveloperMutation.isPending}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        {dev.skills && dev.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-3">
                            {dev.skills.slice(0, 4).map((skill: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                            {dev.skills.length > 4 && (
                              <Badge variant="outline" className="text-xs">
                                +{dev.skills.length - 4}
                              </Badge>
                            )}
                          </div>
                        )}
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* All Developers */}
            <TabsContent value="all" className="mt-6">
              <div className="space-y-6">
                {/* Pending Section */}
                {filteredPending.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-orange-600">Pending Approval</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {filteredPending.map((dev) => (
                          <div key={dev.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center space-x-3">
                              <img 
                                src={dev.profileImageUrl || "https://via.placeholder.com/32x32"} 
                                alt="Profile" 
                                className="w-8 h-8 rounded-full object-cover"
                              />
                              <div>
                                <p className="font-medium text-sm">{dev.firstName} {dev.lastName}</p>
                                <p className="text-muted-foreground text-xs">{dev.email}</p>
                              </div>
                            </div>
                            <Badge variant="outline">Pending</Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Approved Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-green-600">Active Team</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                      {filteredApproved.map((dev) => (
                        <div key={dev.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                          <img 
                            src={dev.profileImageUrl || "https://via.placeholder.com/32x32"} 
                            alt="Profile" 
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div>
                            <p className="font-medium text-sm">{dev.firstName} {dev.lastName}</p>
                            <p className="text-muted-foreground text-xs">{dev.role || "Developer"}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
