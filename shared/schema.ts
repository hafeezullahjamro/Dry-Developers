import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  integer,
  decimal,
  boolean,
  serial,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default("developer"), // developer, admin
  status: varchar("status").default("pending"), // pending, approved, rejected
  bio: text("bio"),
  skills: jsonb("skills").$type<string[]>().default([]),
  githubUrl: varchar("github_url"),
  linkedinUrl: varchar("linkedin_url"),
  position: varchar("position"), // e.g., "Full Stack Developer", "CEO"
  experience: varchar("experience"), // e.g., "3+ years"
  availability: varchar("availability"), // e.g., "full-time", "part-time"
  hourlyRate: integer("hourly_rate"),
  location: varchar("location"),
  completedProjects: integer("completed_projects").default(0),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  totalEarnings: decimal("total_earnings", { precision: 10, scale: 2 }).default("0.00"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description"),
  imageUrl: varchar("image_url"),
  technologies: jsonb("technologies").$type<string[]>().default([]),
  projectUrl: varchar("project_url"),
  githubUrl: varchar("github_url"),
  liveUrl: varchar("live_url"),
  clientName: varchar("client_name"),
  clientEmail: varchar("client_email"),
  budget: integer("budget"),
  timeline: varchar("timeline"),
  progress: integer("progress").default(0),
  status: varchar("status").default("active"), // active, archived, completed, in_progress
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description"),
  assignedTo: varchar("assigned_to").references(() => users.id),
  projectId: integer("project_id").references(() => projects.id),
  status: varchar("status").default("pending"), // pending, in_progress, submitted, completed, rejected
  priority: varchar("priority").default("medium"), // low, medium, high
  dueDate: timestamp("due_date"),
  estimatedHours: integer("estimated_hours"),
  actualHours: integer("actual_hours"),
  progress: integer("progress").default(0), // 0-100
  payment: decimal("payment", { precision: 10, scale: 2 }).default("0.00"),
  isPaid: boolean("is_paid").default(false),
  submissionUrl: varchar("submission_url"),
  feedback: text("feedback"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const clientRequests = pgTable("client_requests", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  email: varchar("email").notNull(),
  company: varchar("company"),
  message: text("message").notNull(),
  projectType: varchar("project_type"),
  budget: varchar("budget"),
  timeline: varchar("timeline"),
  description: text("description"),
  attachmentUrl: varchar("attachment_url"),
  status: varchar("status").default("pending"), // pending, in_review, accepted, declined, completed
  assignedTo: varchar("assigned_to").references(() => users.id),
  estimatedCost: decimal("estimated_cost", { precision: 10, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const newsArticles = pgTable("news_articles", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  summary: text("summary"),
  imageUrl: varchar("image_url"),
  authorId: varchar("author_id").references(() => users.id),
  isPublished: boolean("is_published").default(false),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  type: varchar("type").default("info"), // info, success, warning, error
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const ratings = pgTable("ratings", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").references(() => tasks.id),
  developerId: varchar("developer_id").references(() => users.id),
  rating: integer("rating").notNull(), // 1-5
  feedback: text("feedback"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Time tracking for tasks and projects
export const timeEntries = pgTable("time_entries", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").references(() => tasks.id),
  projectId: integer("project_id").references(() => projects.id),
  userId: varchar("user_id").references(() => users.id).notNull(),
  description: text("description"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  duration: integer("duration"), // in minutes
  hourlyRate: decimal("hourly_rate", { precision: 8, scale: 2 }),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }),
  isApproved: boolean("is_approved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Invoices and billing
export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  clientName: varchar("client_name").notNull(),
  clientEmail: varchar("client_email").notNull(),
  invoiceNumber: varchar("invoice_number").unique().notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  tax: decimal("tax", { precision: 10, scale: 2 }).default("0.00"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status").default("draft"), // draft, sent, paid, overdue
  dueDate: timestamp("due_date"),
  paidDate: timestamp("paid_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Knowledge base and documentation
export const knowledgeBase = pgTable("knowledge_base", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  category: varchar("category").notNull(), // tutorial, guide, troubleshooting, api
  tags: jsonb("tags").$type<string[]>().default([]),
  authorId: varchar("author_id").references(() => users.id).notNull(),
  isPublic: boolean("is_public").default(false),
  views: integer("views").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Team meetings and events
export const meetings = pgTable("meetings", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  meetingUrl: varchar("meeting_url"),
  location: varchar("location"),
  organizerId: varchar("organizer_id").references(() => users.id).notNull(),
  attendees: jsonb("attendees").$type<string[]>().default([]),
  projectId: integer("project_id").references(() => projects.id),
  type: varchar("type").default("meeting"), // meeting, standup, review, planning
  createdAt: timestamp("created_at").defaultNow(),
});

// File uploads and attachments
export const fileAttachments = pgTable("file_attachments", {
  id: serial("id").primaryKey(),
  fileName: varchar("file_name").notNull(),
  originalName: varchar("original_name").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: varchar("mime_type").notNull(),
  filePath: varchar("file_path").notNull(),
  uploadedBy: varchar("uploaded_by").references(() => users.id).notNull(),
  projectId: integer("project_id").references(() => projects.id),
  taskId: integer("task_id").references(() => tasks.id),
  clientRequestId: integer("client_request_id").references(() => clientRequests.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Client feedback and testimonials
export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  clientName: varchar("client_name").notNull(),
  clientCompany: varchar("client_company"),
  clientPosition: varchar("client_position"),
  content: text("content").notNull(),
  rating: integer("rating").notNull(), // 1-5 stars
  projectId: integer("project_id").references(() => projects.id),
  isApproved: boolean("is_approved").default(false),
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  tasks: many(tasks),
  clientRequests: many(clientRequests),
  newsArticles: many(newsArticles),
  notifications: many(notifications),
  ratings: many(ratings),
  timeEntries: many(timeEntries),
  knowledgeBaseArticles: many(knowledgeBase),
  organizedMeetings: many(meetings),
  fileUploads: many(fileAttachments),
}));

export const tasksRelations = relations(tasks, ({ one, many }) => ({
  assignedUser: one(users, {
    fields: [tasks.assignedTo],
    references: [users.id],
  }),
  ratings: many(ratings),
}));

export const clientRequestsRelations = relations(clientRequests, ({ one }) => ({
  assignedUser: one(users, {
    fields: [clientRequests.assignedTo],
    references: [users.id],
  }),
}));

export const newsArticlesRelations = relations(newsArticles, ({ one }) => ({
  author: one(users, {
    fields: [newsArticles.authorId],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const ratingsRelations = relations(ratings, ({ one }) => ({
  task: one(tasks, {
    fields: [ratings.taskId],
    references: [tasks.id],
  }),
  developer: one(users, {
    fields: [ratings.developerId],
    references: [users.id],
  }),
}));

// Additional relations for new tables
export const timeEntriesRelations = relations(timeEntries, ({ one }) => ({
  task: one(tasks, {
    fields: [timeEntries.taskId],
    references: [tasks.id],
  }),
  project: one(projects, {
    fields: [timeEntries.projectId],
    references: [projects.id],
  }),
  user: one(users, {
    fields: [timeEntries.userId],
    references: [users.id],
  }),
}));

export const invoicesRelations = relations(invoices, ({ one }) => ({
  project: one(projects, {
    fields: [invoices.projectId],
    references: [projects.id],
  }),
}));

export const knowledgeBaseRelations = relations(knowledgeBase, ({ one }) => ({
  author: one(users, {
    fields: [knowledgeBase.authorId],
    references: [users.id],
  }),
}));

export const meetingsRelations = relations(meetings, ({ one }) => ({
  organizer: one(users, {
    fields: [meetings.organizerId],
    references: [users.id],
  }),
  project: one(projects, {
    fields: [meetings.projectId],
    references: [projects.id],
  }),
}));

export const fileAttachmentsRelations = relations(fileAttachments, ({ one }) => ({
  uploader: one(users, {
    fields: [fileAttachments.uploadedBy],
    references: [users.id],
  }),
  project: one(projects, {
    fields: [fileAttachments.projectId],
    references: [projects.id],
  }),
  task: one(tasks, {
    fields: [fileAttachments.taskId],
    references: [tasks.id],
  }),
  clientRequest: one(clientRequests, {
    fields: [fileAttachments.clientRequestId],
    references: [clientRequests.id],
  }),
}));

export const testimonialsRelations = relations(testimonials, ({ one }) => ({
  project: one(projects, {
    fields: [testimonials.projectId],
    references: [projects.id],
  }),
}));

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type InsertProject = typeof projects.$inferInsert;
export type Project = typeof projects.$inferSelect;

export type InsertTask = typeof tasks.$inferInsert;
export type Task = typeof tasks.$inferSelect;

export type InsertClientRequest = typeof clientRequests.$inferInsert;
export type ClientRequest = typeof clientRequests.$inferSelect;

export type InsertNewsArticle = typeof newsArticles.$inferInsert;
export type NewsArticle = typeof newsArticles.$inferSelect;

export type InsertNotification = typeof notifications.$inferInsert;
export type Notification = typeof notifications.$inferSelect;

export type InsertRating = typeof ratings.$inferInsert;
export type Rating = typeof ratings.$inferSelect;

export type InsertTimeEntry = typeof timeEntries.$inferInsert;
export type TimeEntry = typeof timeEntries.$inferSelect;

export type InsertInvoice = typeof invoices.$inferInsert;
export type Invoice = typeof invoices.$inferSelect;

export type InsertKnowledgeBase = typeof knowledgeBase.$inferInsert;
export type KnowledgeBase = typeof knowledgeBase.$inferSelect;

export type InsertMeeting = typeof meetings.$inferInsert;
export type Meeting = typeof meetings.$inferSelect;

export type InsertFileAttachment = typeof fileAttachments.$inferInsert;
export type FileAttachment = typeof fileAttachments.$inferSelect;

export type InsertTestimonial = typeof testimonials.$inferInsert;
export type Testimonial = typeof testimonials.$inferSelect;

// Zod schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertClientRequestSchema = createInsertSchema(clientRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNewsArticleSchema = createInsertSchema(newsArticles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertRatingSchema = createInsertSchema(ratings).omit({
  id: true,
  createdAt: true,
});
