import {
  users,
  projects,
  tasks,
  clientRequests,
  newsArticles,
  notifications,
  ratings,
  timeEntries,
  invoices,
  knowledgeBase,
  meetings,
  fileAttachments,
  testimonials,
  type User,
  type UpsertUser,
  type Project,
  type InsertProject,
  type Task,
  type InsertTask,
  type ClientRequest,
  type InsertClientRequest,
  type NewsArticle,
  type InsertNewsArticle,
  type Notification,
  type InsertNotification,
  type Rating,
  type InsertRating,
  type TimeEntry,
  type InsertTimeEntry,
  type Invoice,
  type InsertInvoice,
  type KnowledgeBase,
  type InsertKnowledgeBase,
  type Meeting,
  type InsertMeeting,
  type FileAttachment,
  type InsertFileAttachment,
  type Testimonial,
  type InsertTestimonial,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUser(user: Partial<User>): Promise<User>;
  getUserByEmail(email: string): Promise<User | undefined>;
  validateUserCredentials(email: string, password: string): Promise<User | null>;
  
  // Developer management
  updateUserStatus(id: string, status: string): Promise<User | undefined>;
  getApprovedDevelopers(): Promise<User[]>;
  getPendingDevelopers(): Promise<User[]>;
  updateUserProfile(id: string, data: Partial<User>): Promise<User | undefined>;

  // Project management
  createProject(project: InsertProject): Promise<Project>;
  getProjects(): Promise<Project[]>;
  getPublicProjects(): Promise<Project[]>;
  updateProject(id: number, data: Partial<Project>): Promise<Project | undefined>;
  deleteProject(id: number): Promise<void>;

  // Task management
  createTask(task: InsertTask): Promise<Task>;
  getTasks(): Promise<Task[]>;
  getTasksByUser(userId: string): Promise<Task[]>;
  updateTask(id: number, data: Partial<Task>): Promise<Task | undefined>;
  deleteTask(id: number): Promise<void>;

  // Client requests
  createClientRequest(request: InsertClientRequest): Promise<ClientRequest>;
  getClientRequests(): Promise<ClientRequest[]>;
  updateClientRequest(id: number, data: Partial<ClientRequest>): Promise<ClientRequest | undefined>;

  // News articles
  createNewsArticle(article: InsertNewsArticle): Promise<NewsArticle>;
  getPublishedNews(): Promise<NewsArticle[]>;
  getAllNews(): Promise<NewsArticle[]>;
  updateNewsArticle(id: number, data: Partial<NewsArticle>): Promise<NewsArticle | undefined>;
  deleteNewsArticle(id: number): Promise<void>;

  // Notifications
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string): Promise<Notification[]>;
  markNotificationAsRead(id: number): Promise<void>;

  // Ratings
  createRating(rating: InsertRating): Promise<Rating>;
  getRatingsByDeveloper(developerId: string): Promise<Rating[]>;
  updateDeveloperRating(developerId: string): Promise<void>;

  // Dashboard stats
  getDashboardStats(): Promise<any>;

  // Time tracking
  createTimeEntry(entry: InsertTimeEntry): Promise<TimeEntry>;
  getTimeEntries(): Promise<TimeEntry[]>;
  getTimeEntriesByUser(userId: string): Promise<TimeEntry[]>;
  getTimeEntriesByProject(projectId: number): Promise<TimeEntry[]>;
  updateTimeEntry(id: number, data: Partial<TimeEntry>): Promise<TimeEntry | undefined>;
  deleteTimeEntry(id: number): Promise<void>;

  // Invoice management
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  getInvoices(): Promise<Invoice[]>;
  getInvoicesByProject(projectId: number): Promise<Invoice[]>;
  updateInvoice(id: number, data: Partial<Invoice>): Promise<Invoice | undefined>;
  deleteInvoice(id: number): Promise<void>;

  // Knowledge base
  createKnowledgeArticle(article: InsertKnowledgeBase): Promise<KnowledgeBase>;
  getKnowledgeArticles(): Promise<KnowledgeBase[]>;
  getPublicKnowledgeArticles(): Promise<KnowledgeBase[]>;
  getKnowledgeArticlesByCategory(category: string): Promise<KnowledgeBase[]>;
  updateKnowledgeArticle(id: number, data: Partial<KnowledgeBase>): Promise<KnowledgeBase | undefined>;
  deleteKnowledgeArticle(id: number): Promise<void>;

  // Meeting management
  createMeeting(meeting: InsertMeeting): Promise<Meeting>;
  getMeetings(): Promise<Meeting[]>;
  getMeetingsByUser(userId: string): Promise<Meeting[]>;
  getMeetingsByProject(projectId: number): Promise<Meeting[]>;
  updateMeeting(id: number, data: Partial<Meeting>): Promise<Meeting | undefined>;
  deleteMeeting(id: number): Promise<void>;

  // File management
  createFileAttachment(file: InsertFileAttachment): Promise<FileAttachment>;
  getFileAttachments(): Promise<FileAttachment[]>;
  getFileAttachmentsByProject(projectId: number): Promise<FileAttachment[]>;
  getFileAttachmentsByTask(taskId: number): Promise<FileAttachment[]>;
  deleteFileAttachment(id: number): Promise<void>;

  // Testimonials
  createTestimonial(testimonial: InsertTestimonial): Promise<Testimonial>;
  getTestimonials(): Promise<Testimonial[]>;
  getPublicTestimonials(): Promise<Testimonial[]>;
  updateTestimonial(id: number, data: Partial<Testimonial>): Promise<Testimonial | undefined>;
  deleteTestimonial(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createUser(userData: Partial<User>): Promise<User> {
    const userId = `user_${Date.now()}`;
    const [user] = await db
      .insert(users)
      .values({
        id: userId,
        email: userData.email!,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: userData.role || 'developer',
        status: userData.status || 'pending',
        skills: userData.skills || [],
        bio: userData.bio,
        experience: userData.experience,
        availability: userData.availability,
        hourlyRate: userData.hourlyRate,
        location: userData.location,
        profileImageUrl: userData.profileImageUrl || `https://i.pravatar.cc/150?u=${userData.email}`,
      })
      .returning();
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async validateUserCredentials(email: string, password: string): Promise<User | null> {
    // Simple password validation - in production, use proper hashing
    const predefinedUsers = {
      'admin@drydevelopers.com': { password: 'admin123', id: 'admin_001' },
      'alex.smith@drydevelopers.com': { password: 'dev123', id: 'dev_001' },
      'emma.davis@drydevelopers.com': { password: 'dev123', id: 'dev_002' },
      'michael.brown@drydevelopers.com': { password: 'dev123', id: 'dev_003' },
      'sophia.wilson@drydevelopers.com': { password: 'dev123', id: 'dev_004' },
      'james.taylor@drydevelopers.com': { password: 'dev123', id: 'dev_005' },
      'olivia.martinez@drydevelopers.com': { password: 'dev123', id: 'dev_006' },
    };

    const userCreds = predefinedUsers[email as keyof typeof predefinedUsers];
    if (userCreds && userCreds.password === password) {
      const user = await this.getUser(userCreds.id);
      return user || null;
    }
    return null;
  }

  async updateUserStatus(id: string, status: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ status, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getApprovedDevelopers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(and(eq(users.status, "approved"), eq(users.isActive, true)))
      .orderBy(desc(users.rating));
  }

  async getPendingDevelopers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(eq(users.status, "pending"))
      .orderBy(desc(users.createdAt));
  }

  async updateUserProfile(id: string, data: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Project management
  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects).orderBy(desc(projects.createdAt));
  }

  async getPublicProjects(): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.isPublic, true))
      .orderBy(desc(projects.createdAt));
  }

  async updateProject(id: number, data: Partial<Project>): Promise<Project | undefined> {
    const [project] = await db
      .update(projects)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return project;
  }

  async deleteProject(id: number): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  // Task management
  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db.insert(tasks).values(task).returning();
    return newTask;
  }

  async getTasks(): Promise<Task[]> {
    return await db.select().from(tasks).orderBy(desc(tasks.createdAt));
  }

  async getTasksByUser(userId: string): Promise<Task[]> {
    return await db
      .select()
      .from(tasks)
      .where(eq(tasks.assignedTo, userId))
      .orderBy(desc(tasks.createdAt));
  }

  async updateTask(id: number, data: Partial<Task>): Promise<Task | undefined> {
    const [task] = await db
      .update(tasks)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    return task;
  }

  async deleteTask(id: number): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  // Client requests
  async createClientRequest(request: InsertClientRequest): Promise<ClientRequest> {
    const [newRequest] = await db.insert(clientRequests).values(request).returning();
    return newRequest;
  }

  async getClientRequests(): Promise<ClientRequest[]> {
    return await db.select().from(clientRequests).orderBy(desc(clientRequests.createdAt));
  }

  async updateClientRequest(id: number, data: Partial<ClientRequest>): Promise<ClientRequest | undefined> {
    const [request] = await db
      .update(clientRequests)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(clientRequests.id, id))
      .returning();
    return request;
  }

  // News articles
  async createNewsArticle(article: InsertNewsArticle): Promise<NewsArticle> {
    const [newArticle] = await db.insert(newsArticles).values(article).returning();
    return newArticle;
  }

  async getPublishedNews(): Promise<NewsArticle[]> {
    return await db
      .select()
      .from(newsArticles)
      .where(eq(newsArticles.isPublished, true))
      .orderBy(desc(newsArticles.publishedAt));
  }

  async getAllNews(): Promise<NewsArticle[]> {
    return await db.select().from(newsArticles).orderBy(desc(newsArticles.createdAt));
  }

  async updateNewsArticle(id: number, data: Partial<NewsArticle>): Promise<NewsArticle | undefined> {
    const [article] = await db
      .update(newsArticles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(newsArticles.id, id))
      .returning();
    return article;
  }

  async deleteNewsArticle(id: number): Promise<void> {
    await db.delete(newsArticles).where(eq(newsArticles.id, id));
  }

  // Notifications
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async getUserNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async markNotificationAsRead(id: number): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  // Ratings
  async createRating(rating: InsertRating): Promise<Rating> {
    const [newRating] = await db.insert(ratings).values(rating).returning();
    
    // Update developer's average rating
    if (rating.developerId) {
      await this.updateDeveloperRating(rating.developerId);
    }
    
    return newRating;
  }

  async getRatingsByDeveloper(developerId: string): Promise<Rating[]> {
    return await db
      .select()
      .from(ratings)
      .where(eq(ratings.developerId, developerId))
      .orderBy(desc(ratings.createdAt));
  }

  async updateDeveloperRating(developerId: string): Promise<void> {
    const result = await db
      .select({
        avgRating: sql`AVG(${ratings.rating})`.as('avgRating'),
      })
      .from(ratings)
      .where(eq(ratings.developerId, developerId));

    const avgRating = result[0]?.avgRating || 0;
    
    await db
      .update(users)
      .set({ 
        rating: avgRating.toString(),
        updatedAt: new Date() 
      })
      .where(eq(users.id, developerId));
  }

  // Dashboard stats
  async getDashboardStats(): Promise<any> {
    const totalProjects = await db
      .select({ count: sql`count(*)`.as('count') })
      .from(projects);

    const activeDevelopers = await db
      .select({ count: sql`count(*)`.as('count') })
      .from(users)
      .where(and(eq(users.status, "approved"), eq(users.isActive, true)));

    const pendingTasks = await db
      .select({ count: sql`count(*)`.as('count') })
      .from(tasks)
      .where(eq(tasks.status, "pending"));

    const clientRequestsCount = await db
      .select({ count: sql`count(*)`.as('count') })
      .from(clientRequests)
      .where(eq(clientRequests.status, "pending"));

    const totalRevenue = await db
      .select({ 
        total: sql`SUM(${tasks.payment})`.as('total') 
      })
      .from(tasks)
      .where(eq(tasks.isPaid, true));

    return {
      totalProjects: totalProjects[0]?.count || 0,
      activeDevelopers: activeDevelopers[0]?.count || 0,
      pendingTasks: pendingTasks[0]?.count || 0,
      clientRequests: clientRequestsCount[0]?.count || 0,
      totalRevenue: totalRevenue[0]?.total || 0,
    };
  }
}

export const storage = new DatabaseStorage();
