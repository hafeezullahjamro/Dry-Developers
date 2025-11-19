import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { seedDatabase } from "./seed";
import { z } from "zod";
import {
  insertProjectSchema,
  insertTaskSchema,
  insertClientRequestSchema,
  insertNewsArticleSchema,
  insertNotificationSchema,
  insertRatingSchema,
} from "@shared/schema";
import type { NewsArticle } from "@shared/schema";
import multer from "multer";
import path from "path";

// Configure multer for file uploads
const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Invalid file type"));
    }
  },
});

// Unified authentication middleware
const isAuthenticatedUnified = async (req: any, res: any, next: any) => {
  try {
    // Check session-based auth first
    if (req.session?.user) {
      req.user = req.session.user;
      return next();
    }
    
    // Check Replit OAuth auth
    if (req.isAuthenticated && req.user?.claims?.sub) {
      return next();
    }
    
    return res.status(401).json({ message: "Unauthorized" });
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(401).json({ message: "Unauthorized" });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      // Check both session and Replit auth
      if (req.session?.user) {
        const user = await storage.getUser(req.session.user.id);
        return res.json(user);
      }
      
      if (req.isAuthenticated && req.user?.claims?.sub) {
        const userId = req.user.claims?.sub || req.user.id;
        const user = await storage.getUser(userId);
        return res.json(user);
      }
      
      res.status(401).json({ message: "Unauthorized" });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      const user = await storage.validateUserCredentials(email, password);
      
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      if (user.status !== "approved") {
        return res.status(403).json({ message: "Account pending approval" });
      }

      // Store user in session
      (req as any).session.user = {
        id: user.id,
        email: user.email,
        role: user.role,
        claims: { sub: user.id }
      };
      
      // Save session explicitly
      await new Promise((resolve, reject) => {
        (req as any).session.save((err: any) => {
          if (err) reject(err);
          else resolve(null);
        });
      });

      res.json({ 
        message: "Login successful", 
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          status: user.status
        }
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/signup", async (req, res) => {
    try {
      const userData = req.body;
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User with this email already exists" });
      }

      // Create new user
      const newUser = await storage.createUser({
        ...userData,
        skills: userData.skills ? userData.skills.split(",").map((s: string) => s.trim()) : [],
        status: "pending" // All new signups require approval
      });

      res.status(201).json({ 
        message: "Account created successfully. Awaiting approval.",
        user: {
          id: newUser.id,
          email: newUser.email,
          status: newUser.status
        }
      });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ message: "Failed to create account" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    (req as any).session.destroy(() => {
      res.json({ message: "Logged out successfully" });
    });
  });

  // Public routes
  app.get('/api/public/projects', async (req, res) => {
    try {
      const projects = await storage.getPublicProjects();
      res.json(projects);
    } catch (error) {
      console.error("Error fetching public projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get('/api/public/developers', async (req, res) => {
    try {
      const developers = await storage.getApprovedDevelopers();
      res.json(developers);
    } catch (error) {
      console.error("Error fetching developers:", error);
      res.status(500).json({ message: "Failed to fetch developers" });
    }
  });

  app.get('/api/public/news', async (req, res) => {
    try {
      const news = await storage.getPublishedNews();
      res.json(news);
    } catch (error) {
      console.error("Error fetching news:", error);
      res.status(500).json({ message: "Failed to fetch news" });
    }
  });

  app.post('/api/public/client-request', upload.single('attachment'), async (req, res) => {
    try {
      const validatedData = insertClientRequestSchema.parse({
        ...req.body,
        attachmentUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
      });
      
      const request = await storage.createClientRequest(validatedData);
      res.json(request);
    } catch (error) {
      console.error("Error creating client request:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid request data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create request" });
      }
    }
  });

  // Developer routes
  app.get('/api/developer/tasks', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const userId = req.user.claims?.sub || req.user.id;
      const tasks = await storage.getTasksByUser(userId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching developer tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.patch('/api/developer/task/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const taskId = parseInt(req.params.id);
      const userId = req.user.claims?.sub || req.user.id;
      
      // Verify task belongs to user
      const tasks = await storage.getTasksByUser(userId);
      const task = tasks.find(t => t.id === taskId);
      
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      const updatedTask = await storage.updateTask(taskId, req.body);
      res.json(updatedTask);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ message: "Failed to update task" });
    }
  });

  app.get('/api/developer/notifications', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const userId = req.user.claims?.sub || req.user.id;
      const notifications = await storage.getUserNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.patch('/api/developer/profile', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const userId = req.user.claims?.sub || req.user.id;
      const updatedUser = await storage.updateUserProfile(userId, req.body);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Admin routes
  app.get('/api/admin/stats', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get('/api/admin/developers', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const approved = await storage.getApprovedDevelopers();
      const pending = await storage.getPendingDevelopers();
      res.json({ approved, pending });
    } catch (error) {
      console.error("Error fetching developers:", error);
      res.status(500).json({ message: "Failed to fetch developers" });
    }
  });

  app.patch('/api/admin/developer/:id/status', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { status } = req.body;
      const developerId = req.params.id;
      
      const updatedDeveloper = await storage.updateUserStatus(developerId, status);
      
      // Create notification for the developer
      if (updatedDeveloper) {
        await storage.createNotification({
          userId: developerId,
          title: `Application ${status}`,
          message: `Your developer application has been ${status}.`,
          type: status === 'approved' ? 'success' : 'info',
        });
      }
      
      res.json(updatedDeveloper);
    } catch (error) {
      console.error("Error updating developer status:", error);
      res.status(500).json({ message: "Failed to update status" });
    }
  });

  // Delete developer (admin only)
  app.delete('/api/admin/developer/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const developerId = req.params.id;
      
      // Don't allow deleting admin accounts
      const developerToDelete = await storage.getUser(developerId);
      if (developerToDelete?.role === 'admin') {
        return res.status(403).json({ message: "Cannot delete admin accounts" });
      }
      
      // Note: In a real app, you might want to soft delete or archive instead
      // For now we'll implement a proper deletion via storage
      await storage.deleteUser(developerId);
      
      res.json({ message: "Developer deleted successfully" });
    } catch (error) {
      console.error("Error deleting developer:", error);
      res.status(500).json({ message: "Failed to delete developer" });
    }
  });

  app.post('/api/admin/task', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const validatedData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(validatedData);
      
      // Create notification for assigned developer
      if (task.assignedTo) {
        await storage.createNotification({
          userId: task.assignedTo,
          title: "New Task Assigned",
          message: `You have been assigned a new task: ${task.title}`,
          type: "info",
        });
      }
      
      res.json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid task data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create task" });
      }
    }
  });

  app.get('/api/admin/tasks', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const tasks = await storage.getTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  // Update task (admin only)
  app.patch('/api/admin/task/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const taskId = parseInt(req.params.id);
      const task = await storage.updateTask(taskId, req.body);
      
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      res.json(task);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ message: "Failed to update task" });
    }
  });

  // Delete task (admin only)
  app.delete('/api/admin/task/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const taskId = parseInt(req.params.id);
      await storage.deleteTask(taskId);
      res.json({ message: "Task deleted successfully" });
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  app.post('/api/admin/project', isAuthenticatedUnified, upload.single('image'), async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const validatedData = insertProjectSchema.parse({
        ...req.body,
        technologies: JSON.parse(req.body.technologies || '[]'),
        imageUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
      });
      
      const project = await storage.createProject(validatedData);
      res.json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid project data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create project" });
      }
    }
  });

  app.get('/api/admin/projects', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const projects = await storage.getProjects();
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get('/api/admin/client-requests', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const requests = await storage.getClientRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching client requests:", error);
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });

  // Admin news routes
  app.get('/api/admin/news', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const articles = await storage.getAllNews();
      res.json(articles);
    } catch (error) {
      console.error("Error fetching news articles:", error);
      res.status(500).json({ message: "Failed to fetch articles" });
    }
  });

  app.post('/api/admin/news', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const summary = typeof req.body.summary === "string" && req.body.summary.trim().length > 0
        ? req.body.summary.trim()
        : null;
      const imageUrl = typeof req.body.imageUrl === "string" && req.body.imageUrl.trim().length > 0
        ? req.body.imageUrl.trim()
        : null;
      const isPublished = Boolean(req.body.isPublished);

      const validatedData = insertNewsArticleSchema.parse({
        ...req.body,
        summary,
        imageUrl,
        isPublished,
        authorId: req.user.claims?.sub || req.user.id,
        publishedAt: isPublished ? new Date() : null,
      });
      
      const article = await storage.createNewsArticle(validatedData);
      res.json(article);
    } catch (error) {
      console.error("Error creating news article:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid article data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create article" });
      }
    }
  });

  app.patch('/api/admin/news/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const articleId = parseInt(req.params.id);
      const summary = typeof req.body.summary === "string" && req.body.summary.trim().length > 0
        ? req.body.summary.trim()
        : req.body.summary === "" ? null : undefined;
      const imageUrl = typeof req.body.imageUrl === "string" && req.body.imageUrl.trim().length > 0
        ? req.body.imageUrl.trim()
        : req.body.imageUrl === "" ? null : undefined;
      const updatePayload: Partial<NewsArticle> = {
        ...req.body,
        summary,
        imageUrl,
      };
      if (typeof req.body.isPublished === "boolean") {
        updatePayload.isPublished = req.body.isPublished;
        updatePayload.publishedAt = req.body.isPublished ? new Date() : null;
      }

      const article = await storage.updateNewsArticle(articleId, updatePayload);
      
      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }
      
      res.json(article);
    } catch (error) {
      console.error("Error updating news article:", error);
      res.status(500).json({ message: "Failed to update article" });
    }
  });

  app.delete('/api/admin/news/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const articleId = parseInt(req.params.id);
      await storage.deleteNewsArticle(articleId);
      res.json({ message: "Article deleted successfully" });
    } catch (error) {
      console.error("Error deleting news article:", error);
      res.status(500).json({ message: "Failed to delete article" });
    }
  });

  // Admin project management routes
  app.patch('/api/admin/project/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const projectId = parseInt(req.params.id);
      const project = await storage.updateProject(projectId, req.body);
      
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      res.json(project);
    } catch (error) {
      console.error("Error updating project:", error);
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  app.delete('/api/admin/project/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const projectId = parseInt(req.params.id);
      await storage.deleteProject(projectId);
      res.json({ message: "Project deleted successfully" });
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // Admin client request management routes
  app.patch('/api/admin/client-request/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims?.sub || req.user.id);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const requestId = parseInt(req.params.id);
      const request = await storage.updateClientRequest(requestId, req.body);
      
      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }
      
      res.json(request);
    } catch (error) {
      console.error("Error updating client request:", error);
      res.status(500).json({ message: "Failed to update request" });
    }
  });

  app.post('/api/rating', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const validatedData = insertRatingSchema.parse(req.body);
      const rating = await storage.createRating(validatedData);
      res.json(rating);
    } catch (error) {
      console.error("Error creating rating:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid rating data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create rating" });
      }
    }
  });

  // Serve uploaded files
  app.use('/uploads', (req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    next();
  });

  // Time tracking routes
  app.get('/api/time-entries', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user.id;
      const timeEntries = await storage.getTimeEntriesByUser(userId);
      res.json(timeEntries);
    } catch (error) {
      console.error("Error fetching time entries:", error);
      res.status(500).json({ message: "Failed to fetch time entries" });
    }
  });

  app.post('/api/time-entries', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const timeEntry = await storage.createTimeEntry(req.body);
      res.status(201).json(timeEntry);
    } catch (error) {
      console.error("Error creating time entry:", error);
      res.status(500).json({ message: "Failed to create time entry" });
    }
  });

  app.patch('/api/time-entries/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const timeEntry = await storage.updateTimeEntry(parseInt(req.params.id), req.body);
      if (!timeEntry) {
        return res.status(404).json({ message: "Time entry not found" });
      }
      res.json(timeEntry);
    } catch (error) {
      console.error("Error updating time entry:", error);
      res.status(500).json({ message: "Failed to update time entry" });
    }
  });

  app.delete('/api/time-entries/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      await storage.deleteTimeEntry(parseInt(req.params.id));
      res.json({ message: "Time entry deleted successfully" });
    } catch (error) {
      console.error("Error deleting time entry:", error);
      res.status(500).json({ message: "Failed to delete time entry" });
    }
  });

  // Knowledge base routes
  app.get('/api/knowledge-base', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const articles = await storage.getKnowledgeArticles();
      res.json(articles);
    } catch (error) {
      console.error("Error fetching knowledge articles:", error);
      res.status(500).json({ message: "Failed to fetch knowledge articles" });
    }
  });

  app.post('/api/knowledge-base', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user.id;
      const article = await storage.createKnowledgeArticle({
        ...req.body,
        authorId: userId,
      });
      res.status(201).json(article);
    } catch (error) {
      console.error("Error creating knowledge article:", error);
      res.status(500).json({ message: "Failed to create knowledge article" });
    }
  });

  app.patch('/api/knowledge-base/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const article = await storage.updateKnowledgeArticle(parseInt(req.params.id), req.body);
      if (!article) {
        return res.status(404).json({ message: "Knowledge article not found" });
      }
      res.json(article);
    } catch (error) {
      console.error("Error updating knowledge article:", error);
      res.status(500).json({ message: "Failed to update knowledge article" });
    }
  });

  app.delete('/api/knowledge-base/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      await storage.deleteKnowledgeArticle(parseInt(req.params.id));
      res.json({ message: "Knowledge article deleted successfully" });
    } catch (error) {
      console.error("Error deleting knowledge article:", error);
      res.status(500).json({ message: "Failed to delete knowledge article" });
    }
  });

  // Invoice management routes
  app.get('/api/invoices', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const invoices = await storage.getInvoices();
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching invoices:", error);
      res.status(500).json({ message: "Failed to fetch invoices" });
    }
  });

  app.post('/api/invoices', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const invoice = await storage.createInvoice(req.body);
      res.status(201).json(invoice);
    } catch (error) {
      console.error("Error creating invoice:", error);
      res.status(500).json({ message: "Failed to create invoice" });
    }
  });

  app.patch('/api/invoices/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const invoice = await storage.updateInvoice(parseInt(req.params.id), req.body);
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error) {
      console.error("Error updating invoice:", error);
      res.status(500).json({ message: "Failed to update invoice" });
    }
  });

  app.delete('/api/invoices/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      await storage.deleteInvoice(parseInt(req.params.id));
      res.json({ message: "Invoice deleted successfully" });
    } catch (error) {
      console.error("Error deleting invoice:", error);
      res.status(500).json({ message: "Failed to delete invoice" });
    }
  });

  // Meeting/Calendar routes
  app.get('/api/meetings', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const meetings = await storage.getMeetings();
      res.json(meetings);
    } catch (error) {
      console.error("Error fetching meetings:", error);
      res.status(500).json({ message: "Failed to fetch meetings" });
    }
  });

  app.post('/api/meetings', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user.id;
      const meeting = await storage.createMeeting({
        ...req.body,
        organizerId: userId,
      });
      res.status(201).json(meeting);
    } catch (error) {
      console.error("Error creating meeting:", error);
      res.status(500).json({ message: "Failed to create meeting" });
    }
  });

  app.patch('/api/meetings/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      const meeting = await storage.updateMeeting(parseInt(req.params.id), req.body);
      if (!meeting) {
        return res.status(404).json({ message: "Meeting not found" });
      }
      res.json(meeting);
    } catch (error) {
      console.error("Error updating meeting:", error);
      res.status(500).json({ message: "Failed to update meeting" });
    }
  });

  app.delete('/api/meetings/:id', isAuthenticatedUnified, async (req: any, res) => {
    try {
      await storage.deleteMeeting(parseInt(req.params.id));
      res.json({ message: "Meeting deleted successfully" });
    } catch (error) {
      console.error("Error deleting meeting:", error);
      res.status(500).json({ message: "Failed to delete meeting" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
