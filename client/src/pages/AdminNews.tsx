import { useState } from "react";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import type { NewsArticle } from "@shared/schema";

import { useAuth } from "@/hooks/useAuth";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { Textarea } from "@/components/ui/textarea";

import { Badge } from "@/components/ui/badge";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import { useToast } from "@/hooks/use-toast";

import { apiRequest } from "@/lib/queryClient";

import { isUnauthorizedError } from "@/lib/authUtils";

import { format } from "date-fns";

import { FileText, Plus, Search, Edit, Trash2, Globe, Lock } from "lucide-react";

import AdminSidebar from "@/components/AdminSidebar";



type AdminNewsArticle = Omit<NewsArticle, "createdAt" | "updatedAt" | "publishedAt"> & {

  createdAt: string | null;

  updatedAt: string | null;

  publishedAt: string | null;

  summary: string | null;

  imageUrl: string | null;

};



type NewsFormState = {

  title: string;

  summary: string;

  content: string;

  imageUrl: string;

  isPublished: boolean;

};



const createEmptyFormState = (): NewsFormState => ({

  title: "",

  summary: "",

  content: "",

  imageUrl: "",

  isPublished: false,

});



export default function AdminNews() {

  const { user } = useAuth();

  const { toast } = useToast();

  const queryClient = useQueryClient();

  

  const [searchTerm, setSearchTerm] = useState("");

  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [editingArticle, setEditingArticle] = useState<AdminNewsArticle | null>(null);

  const [editForm, setEditForm] = useState<NewsFormState | null>(null);

  const [newArticle, setNewArticle] = useState<NewsFormState>(() => createEmptyFormState());



  const { data: newsArticles = [], isLoading } = useQuery<AdminNewsArticle[]>({

    queryKey: ["/api/admin/news"],

    enabled: !!user && user.role === "admin",

  });



  const createArticleMutation = useMutation({

    mutationFn: async (articleData: NewsFormState) => {

      return await apiRequest("/api/admin/news", {

        method: "POST",

        data: {

          ...articleData,

          summary: articleData.summary || null,

          imageUrl: articleData.imageUrl || null,

        },

      });

    },

    onSuccess: () => {

      queryClient.invalidateQueries({ queryKey: ["/api/admin/news"] });

      toast({

        title: "Success",

        description: "Article created successfully",

      });

      setNewArticle(createEmptyFormState());

      setIsCreateOpen(false);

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

        description: "Failed to create article",

        variant: "destructive",

      });

    },

  });



  const updateArticleMutation = useMutation({

    mutationFn: async ({ articleId, data }: { articleId: number; data: Partial<NewsFormState> }) => {

      return await apiRequest(`/api/admin/news/${articleId}`, {

        method: "PATCH",

        data: {

          ...data,

          summary: data.summary ?? undefined,

          imageUrl: data.imageUrl ?? undefined,

        },

      });

    },

    onSuccess: () => {

      queryClient.invalidateQueries({ queryKey: ["/api/admin/news"] });

      toast({

        title: "Success",

        description: "Article updated successfully",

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

        description: "Failed to update article",

        variant: "destructive",

      });

    },

  });



  const deleteArticleMutation = useMutation({

    mutationFn: async (articleId: number) => {

      return await apiRequest(`/api/admin/news/${articleId}`, {

        method: "DELETE",

      });

    },

    onSuccess: () => {

      queryClient.invalidateQueries({ queryKey: ["/api/admin/news"] });

      toast({

        title: "Success",

        description: "Article deleted successfully",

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

        description: "Failed to delete article",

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

            <p className="mt-4 text-muted-foreground">Loading news articles...</p>

          </div>

        </div>

      </div>

    );

  }



  const filteredArticles = newsArticles.filter((article) => {

    const search = searchTerm.toLowerCase();

    const matchesSearch =

      article.title.toLowerCase().includes(search) ||

      article.content.toLowerCase().includes(search) ||

      (article.summary ?? "").toLowerCase().includes(search);



    const matchesStatus =

      statusFilter === "all" ||

      (statusFilter === "published" ? article.isPublished : !article.isPublished);



    return matchesSearch && matchesStatus;

  });



  const handleCreateArticle = () => {

    if (!newArticle.title.trim() || !newArticle.content.trim()) {

      toast({

        title: "Error",

        description: "Please fill in title and content",

        variant: "destructive",

      });

      return;

    }

    createArticleMutation.mutate(newArticle);

  };



  const formatDateSafe = (value: string | null) => (value ? format(new Date(value), "MMM d, yyyy") : "Not set");



  const getStatusBadge = (article: AdminNewsArticle) => {

    const isPublished = Boolean(article.isPublished);

    const label = isPublished ? "Published" : "Draft";

    const Icon = isPublished ? Globe : Lock;

    const className = isPublished

      ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"

      : "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";

    return { label, Icon, className };

  };



  const publishedCount = newsArticles.filter((article) => article.isPublished).length;

  const draftCount = newsArticles.length - publishedCount;

  const recentCount = newsArticles.filter((article) => {
    if (!article.updatedAt) return false;
    const updatedAt = new Date(article.updatedAt);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return updatedAt >= thirtyDaysAgo;
  }).length;

  const handleEditClick = (article: AdminNewsArticle) => {
    setEditingArticle(article);
    setEditForm({
      title: article.title,
      summary: article.summary ?? "",
      content: article.content,
      imageUrl: article.imageUrl ?? "",
      isPublished: Boolean(article.isPublished),
    });
  };

  const handleUpdateArticle = () => {
    if (!editingArticle || !editForm) return;
    updateArticleMutation.mutate({
      articleId: editingArticle.id,
      data: editForm,
    });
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

                <h1 className="text-2xl font-bold text-foreground">News & Updates</h1>

                <p className="text-muted-foreground">Manage company news and announcements</p>

              </div>

              

              <div className="flex items-center space-x-4">

                <Badge variant="outline">

                  {newsArticles.length} Total Articles

                </Badge>

                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>

                  <DialogTrigger asChild>

                    <Button>

                      <Plus className="h-4 w-4 mr-2" />

                      New Article

                    </Button>

                  </DialogTrigger>

                  <DialogContent className="max-w-2xl">

                    <DialogHeader>

                      <DialogTitle>Create New Article</DialogTitle>

                      <DialogDescription>

                        Create a new news article or company update

                      </DialogDescription>

                    </DialogHeader>

                    <div className="space-y-4">
                      <Input
                        placeholder="Article title"
                        value={newArticle.title}
                        onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })}
                      />
                      <Textarea
                        placeholder="Short summary"
                        rows={3}
                        value={newArticle.summary}
                        onChange={(e) => setNewArticle({ ...newArticle, summary: e.target.value })}
                      />
                      <Textarea
                        placeholder="Article content"
                        value={newArticle.content}
                        onChange={(e) => setNewArticle({ ...newArticle, content: e.target.value })}
                        rows={6}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <Input
                          placeholder="Image URL (optional)"
                          value={newArticle.imageUrl}
                          onChange={(e) => setNewArticle({ ...newArticle, imageUrl: e.target.value })}
                        />
                        <Select
                          value={newArticle.isPublished ? "published" : "draft"}
                          onValueChange={(value) =>
                            setNewArticle({ ...newArticle, isPublished: value === "published" })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="draft">Save as Draft</SelectItem>
                            <SelectItem value="published">Publish Immediately</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>

                      <Button variant="outline" onClick={() => setIsCreateOpen(false)}>

                        Cancel

                      </Button>

                      <Button onClick={handleCreateArticle} disabled={createArticleMutation.isPending}>

                        {createArticleMutation.isPending ? "Creating..." : "Create Article"}

                      </Button>

                    </DialogFooter>

                  </DialogContent>

                </Dialog>

              </div>

            </div>

          </div>

        </div>



        {/* Content */}

        <div className="p-6">

          {/* Filters */}

          <div className="flex items-center space-x-4 mb-6">

            <div className="relative flex-1 max-w-md">

              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />

              <Input

                placeholder="Search articles..."

                value={searchTerm}

                onChange={(e) => setSearchTerm(e.target.value)}

                className="pl-10"

              />

            </div>

            <Select
              value={statusFilter}
              onValueChange={(value) => setStatusFilter(value as "all" | "published" | "draft")}
            >

              <SelectTrigger className="w-48">

                <SelectValue placeholder="Filter by status" />

              </SelectTrigger>

              <SelectContent>

                <SelectItem value="all">All Statuses</SelectItem>

                <SelectItem value="published">Published</SelectItem>

                <SelectItem value="draft">Draft</SelectItem>

              </SelectContent>

            </Select>

          </div>



          {/* Stats */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

            <Card>

              <CardContent className="p-4">

                <div className="text-center">

                  <p className="text-2xl font-bold text-green-600">

                    {publishedCount}

                  </p>

                  <p className="text-sm text-muted-foreground">Published</p>

                </div>

              </CardContent>

            </Card>

            <Card>

              <CardContent className="p-4">

                <div className="text-center">

                  <p className="text-2xl font-bold text-yellow-600">

                    {draftCount}

                  </p>

                  <p className="text-sm text-muted-foreground">Drafts</p>

                </div>

              </CardContent>

            </Card>

            <Card>

              <CardContent className="p-4">

                <div className="text-center">

                  <p className="text-2xl font-bold text-gray-600">

                    {recentCount}

                  </p>

                  <p className="text-sm text-muted-foreground">Updated (30 days)</p>

                </div>

              </CardContent>

            </Card>

          </div>



          {/* Articles List */}

          <div className="space-y-4">

            {filteredArticles.map((article) => {

              const { label, Icon, className } = getStatusBadge(article);

              return (

                <Card key={article.id}>

                  <CardContent className="p-6">

                    <div className="flex items-start justify-between gap-6">

                      <div className="flex-1">

                        <div className="flex items-center space-x-3 mb-2">

                          <h3 className="text-lg font-semibold">{article.title}</h3>

                          <Badge className={className}>

                            <span className="flex items-center gap-1">

                              <Icon className="h-4 w-4" />

                              {label}

                            </span>

                          </Badge>

                        </div>

                        {article.summary && (

                          <p className="text-sm font-medium mb-2">{article.summary}</p>

                        )}

                        <p className="text-sm text-muted-foreground mb-4 line-clamp-3">

                          {article.content}

                        </p>

                        <div className="text-xs text-muted-foreground mb-3 flex flex-wrap gap-2">

                          <span>Created {formatDateSafe(article.createdAt)}</span>

                          <span>• Updated {formatDateSafe(article.updatedAt)}</span>

                          {article.publishedAt && (

                            <span>• Published {formatDateSafe(article.publishedAt)}</span>

                          )}

                        </div>

                        <div className="text-xs text-muted-foreground mb-4">

                          Author ID: {article.authorId ?? "Unknown"}

                        </div>

                        <div className="flex flex-wrap items-center gap-2">

                          <Button variant="outline" size="sm" onClick={() => handleEditClick(article)}>

                            <Edit className="h-4 w-4 mr-1" />

                            Edit

                          </Button>

                          {article.isPublished ? (

                            <Button

                              variant="outline"

                              size="sm"

                              onClick={() =>

                                updateArticleMutation.mutate({

                                  articleId: article.id,

                                  data: { isPublished: false },

                                })

                              }

                              disabled={updateArticleMutation.isPending}

                            >

                              <Lock className="h-4 w-4 mr-1" />

                              Unpublish

                            </Button>

                          ) : (

                            <Button

                              size="sm"

                              onClick={() =>

                                updateArticleMutation.mutate({

                                  articleId: article.id,

                                  data: { isPublished: true },

                                })

                              }

                              disabled={updateArticleMutation.isPending}

                            >

                              <Globe className="h-4 w-4 mr-1" />

                              Publish

                            </Button>

                          )}

                          <Button

                            variant="outline"

                            size="sm"

                            className="text-destructive hover:text-destructive"

                            onClick={() => {

                              if (confirm("Are you sure you want to delete this article?")) {

                                deleteArticleMutation.mutate(article.id);

                                if (editingArticle?.id === article.id) {

                                  setEditingArticle(null);

                                  setEditForm(null);

                                }

                              }

                            }}

                            disabled={deleteArticleMutation.isPending}

                          >

                            <Trash2 className="h-4 w-4" />

                          </Button>

                        </div>

                      </div>

                      {article.imageUrl && (

                        <div className="w-32 h-32 rounded-lg overflow-hidden bg-muted">

                          <img

                            src={article.imageUrl}

                            alt={article.title}

                            className="w-full h-full object-cover"

                          />

                        </div>

                      )}

                    </div>

                  </CardContent>

                </Card>

              );

            })}

          </div>

          {filteredArticles.length === 0 && (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== "all"
                  ? "No articles match your filters"
                  : "No news articles created yet"}
              </p>
            </div>
          )}
        </div>
        {editingArticle && editForm && (
          <Dialog
            open={!!editingArticle}
            onOpenChange={(open) => {
              if (!open) {
                setEditingArticle(null);
                setEditForm(null);
              }
            }}
          >
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Edit Article</DialogTitle>
                <DialogDescription>
                  Update the article content or publication status.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <Input
                  placeholder="Article title"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                />
                <Textarea
                  placeholder="Short summary"
                  rows={3}
                  value={editForm.summary}
                  onChange={(e) => setEditForm({ ...editForm, summary: e.target.value })}
                />
                <Textarea
                  placeholder="Article content"
                  rows={6}
                  value={editForm.content}
                  onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    placeholder="Image URL (optional)"
                    value={editForm.imageUrl}
                    onChange={(e) => setEditForm({ ...editForm, imageUrl: e.target.value })}
                  />
                  <Select
                    value={editForm.isPublished ? "published" : "draft"}
                    onValueChange={(value) =>
                      setEditForm({ ...editForm, isPublished: value === "published" })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter className="flex justify-between">
                <Button
                  variant="destructive"
                  onClick={() => {
                    if (editingArticle && confirm("Delete this article?")) {
                      deleteArticleMutation.mutate(editingArticle.id);
                      setEditingArticle(null);
                      setEditForm(null);
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditingArticle(null);
                      setEditForm(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleUpdateArticle} disabled={updateArticleMutation.isPending}>
                    {updateArticleMutation.isPending ? "Saving..." : "Update Article"}
                  </Button>
                </div>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}
