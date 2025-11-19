import { db } from "./db";
import { users, projects, tasks, clientRequests, newsArticles, notifications, ratings } from "@shared/schema";

export async function seedDatabase() {
  try {
    console.log("Starting database seeding...");

    // Create admin user
    await db.insert(users).values({
      id: "admin_001",
      email: "admin@drydevelopers.com",
      firstName: "Sarah",
      lastName: "Johnson",
      profileImageUrl: "https://i.pravatar.cc/150?img=44",
      role: "admin",
      status: "approved",
      skills: ["Project Management", "Team Leadership", "Business Strategy"],
      bio: "Lead administrator and project manager at DRY Developers. Passionate about delivering quality software solutions.",
      experience: "5+ years",
      availability: "full-time",
      hourlyRate: 75,
      rating: "5.0",
      completedProjects: 25,
      location: "New York, USA"
    }).onConflictDoNothing();

    // Team Members (Developers)
    const developers = [
      {
        id: "dev_001",
        email: "alex.smith@drydevelopers.com",
        firstName: "Alex",
        lastName: "Smith",
        profileImageUrl: "https://i.pravatar.cc/150?img=12",
        role: "developer",
        status: "approved",
        skills: ["React", "Node.js", "TypeScript", "PostgreSQL"],
        bio: "Full-stack developer specializing in React and Node.js applications. Loves creating efficient, scalable solutions.",
        experience: "3+ years",
        availability: "full-time",
        hourlyRate: 60,
        rating: "4.8",
        completedProjects: 18,
        location: "California, USA"
      },
      {
        id: "dev_002",
        email: "emma.davis@drydevelopers.com",
        firstName: "Emma",
        lastName: "Davis",
        profileImageUrl: "https://i.pravatar.cc/150?img=24",
        role: "developer",
        status: "approved",
        skills: ["Python", "Django", "Machine Learning", "AI"],
        bio: "AI/ML engineer passionate about building intelligent systems and data-driven applications.",
        experience: "4+ years",
        availability: "full-time",
        hourlyRate: 70,
        rating: "4.9",
        completedProjects: 22,
        location: "Toronto, Canada"
      },
      {
        id: "dev_003",
        email: "michael.brown@drydevelopers.com",
        firstName: "Michael",
        lastName: "Brown",
        profileImageUrl: "https://i.pravatar.cc/150?img=33",
        role: "developer",
        status: "approved",
        skills: ["Flutter", "React Native", "iOS", "Android"],
        bio: "Mobile app developer creating cross-platform solutions with Flutter and React Native.",
        experience: "3+ years",
        availability: "full-time",
        hourlyRate: 65,
        rating: "4.7",
        completedProjects: 15,
        location: "London, UK"
      },
      {
        id: "dev_004",
        email: "sophia.wilson@drydevelopers.com",
        firstName: "Sophia",
        lastName: "Wilson",
        profileImageUrl: "https://i.pravatar.cc/150?img=47",
        role: "developer",
        status: "approved",
        skills: ["UI/UX Design", "Figma", "Adobe Creative Suite", "Webflow"],
        bio: "Creative UI/UX designer focused on user-centered design and beautiful, functional interfaces.",
        experience: "4+ years",
        availability: "full-time",
        hourlyRate: 55,
        rating: "4.8",
        completedProjects: 20,
        location: "Berlin, Germany"
      },
      {
        id: "dev_005",
        email: "james.taylor@drydevelopers.com",
        firstName: "James",
        lastName: "Taylor",
        profileImageUrl: "https://i.pravatar.cc/150?img=15",
        role: "developer",
        status: "approved",
        skills: ["DevOps", "AWS", "Docker", "Kubernetes"],
        bio: "DevOps engineer specializing in cloud infrastructure and automated deployment pipelines.",
        experience: "5+ years",
        availability: "full-time",
        hourlyRate: 80,
        rating: "4.9",
        completedProjects: 12,
        location: "Sydney, Australia"
      },
      {
        id: "dev_006",
        email: "olivia.martinez@drydevelopers.com",
        firstName: "Olivia",
        lastName: "Martinez",
        profileImageUrl: "https://i.pravatar.cc/150?img=32",
        role: "developer",
        status: "approved",
        skills: ["Blockchain", "Smart Contracts", "Web3", "Solidity"],
        bio: "Blockchain developer building decentralized applications and smart contracts on various networks.",
        experience: "2+ years",
        availability: "part-time",
        hourlyRate: 85,
        rating: "4.6",
        completedProjects: 8,
        location: "Barcelona, Spain"
      }
    ];

    for (const dev of developers) {
      await db.insert(users).values([dev]).returning().catch(() => null);
    }

    // Pending developer (waiting for approval)
    await db.insert(users).values({
      id: "dev_pending_001",
      email: "newdev@example.com",
      firstName: "John",
      lastName: "Doe",
      profileImageUrl: "https://i.pravatar.cc/150?img=8",
      role: "developer",
      status: "pending",
      skills: ["Vue.js", "Laravel", "PHP", "MySQL"],
      bio: "Enthusiastic developer looking to join the DRY Developers team. Experienced in Vue.js and Laravel.",
      experience: "2+ years",
      availability: "part-time",
      hourlyRate: 45,
      location: "Remote"
    }).returning().catch(() => null);

    // Client projects
    const clientProjects = [
      {
        title: "E-commerce Platform",
        description: "Modern e-commerce platform with advanced analytics and inventory management",
        status: "completed",
        clientName: "TechMart Solutions",
        clientEmail: "contact@techmart.com",
        budget: 25000,
        timeline: "3 months",
        technologies: ["React", "Node.js", "PostgreSQL", "Stripe"],
        isPublic: true,
        imageUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400",
        githubUrl: "https://github.com/drydevelopers/ecommerce-platform",
        liveUrl: "https://techmart-demo.com"
      },
      {
        title: "AI-Powered Analytics Dashboard",
        description: "Real-time analytics dashboard with machine learning insights for business intelligence",
        status: "in_progress", 
        clientName: "DataViz Corp",
        clientEmail: "projects@dataviz.com",
        budget: 35000,
        timeline: "4 months",
        technologies: ["Python", "Django", "TensorFlow", "React", "D3.js"],
        isPublic: true,
        imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400",
        progress: 75
      },
      {
        title: "Mobile Banking App",
        description: "Secure mobile banking application with biometric authentication",
        status: "in_progress",
        clientName: "SecureBank Ltd",
        clientEmail: "tech@securebank.com", 
        budget: 45000,
        timeline: "6 months",
        technologies: ["React Native", "Node.js", "MongoDB", "Blockchain"],
        isPublic: false,
        progress: 40
      },
      {
        title: "Smart Home IoT Platform",
        description: "Complete IoT platform for smart home automation and monitoring",
        status: "completed",
        clientName: "HomeAuto Inc",
        clientEmail: "dev@homeauto.com",
        budget: 30000,
        timeline: "5 months", 
        technologies: ["Vue.js", "Python", "MQTT", "AWS IoT"],
        isPublic: true,
        imageUrl: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400",
        githubUrl: "https://github.com/drydevelopers/smart-home-platform",
        liveUrl: "https://homeauto-demo.com"
      }
    ];

    for (const project of clientProjects) {
      await db.insert(projects).values(project).returning().catch(() => null);
    }

    // Tasks for developers
    const taskList = [
      {
        title: "Implement Payment Gateway Integration",
        description: "Integrate Stripe payment processing for the e-commerce platform",
        status: "completed",
        priority: "high",
        assignedTo: "dev_001",
        projectId: 1,
        dueDate: new Date("2024-12-15"),
        estimatedHours: 20,
        actualHours: 18
      },
      {
        title: "Design User Dashboard UI",
        description: "Create responsive dashboard interface for analytics platform",
        status: "in_progress", 
        priority: "medium",
        assignedTo: "dev_004",
        projectId: 2,
        dueDate: new Date("2025-01-10"),
        estimatedHours: 25,
        actualHours: 15
      },
      {
        title: "Implement Biometric Authentication",
        description: "Add fingerprint and face recognition for mobile banking app",
        status: "pending",
        priority: "high",
        assignedTo: "dev_003",
        projectId: 3,
        dueDate: new Date("2025-01-20"),
        estimatedHours: 30
      },
      {
        title: "Set up CI/CD Pipeline",
        description: "Configure automated testing and deployment for IoT platform",
        status: "completed",
        priority: "medium",
        assignedTo: "dev_005",
        projectId: 4,
        dueDate: new Date("2024-11-30"),
        estimatedHours: 15,
        actualHours: 12
      }
    ];

    for (const task of taskList) {
      await db.insert(tasks).values(task).returning().catch(() => null);
    }

    // Client requests
    const requests = [
      {
        name: "Robert Chen",
        email: "robert@techstartup.com",
        company: "TechStartup Inc",
        message: "We need a complete web application for our SaaS platform. Looking for React frontend with Node.js backend.",
        projectType: "web_development",
        budget: "$20,000 - $50,000",
        timeline: "3-4 months",
        status: "pending"
      },
      {
        name: "Maria Garcia", 
        email: "maria@retailbusiness.com",
        company: "Retail Business Solutions",
        message: "Need a mobile app for our retail business with inventory management and POS integration.",
        projectType: "mobile_app",
        budget: "$15,000 - $30,000",
        timeline: "2-3 months",
        status: "in_review"
      }
    ];

    for (const request of requests) {
      await db.insert(clientRequests).values(request).returning().catch(() => null);
    }

    // News articles
    const articles = [
      {
        title: "DRY Developers Launches New AI Services",
        content: "We're excited to announce our expanded AI and machine learning services, including custom model development and AI integration consulting.",
        authorId: "admin_001",
        status: "published",
        tags: ["AI", "Machine Learning", "Services"],
        imageUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400"
      },
      {
        title: "Team Expansion: Welcome Our New Developers",
        content: "We're growing! Meet our latest team members who bring expertise in blockchain, mobile development, and DevOps.",
        authorId: "admin_001", 
        status: "published",
        tags: ["Team", "Growth", "Hiring"],
        imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400"
      }
    ];

    for (const article of articles) {
      await db.insert(newsArticles).values(article).returning().catch(() => null);
    }

    // Sample notifications
    const notificationsList = [
      {
        userId: "dev_001",
        title: "New Task Assigned",
        message: "You have been assigned to work on Payment Gateway Integration",
        type: "task_assignment",
        isRead: false
      },
      {
        userId: "dev_004",
        title: "Task Deadline Approaching", 
        message: "Design User Dashboard UI is due in 3 days",
        type: "deadline_reminder",
        isRead: false
      },
      {
        userId: "admin_001",
        title: "New Client Request",
        message: "Robert Chen submitted a new project request for web development",
        type: "client_request",
        isRead: false
      }
    ];

    for (const notification of notificationsList) {
      await db.insert(notifications).values(notification).returning().catch(() => null);
    }

    // Sample ratings
    const ratingsList = [
      {
        developerId: "dev_001",
        clientName: "TechMart Solutions",
        projectId: 1,
        rating: 5,
        feedback: "Excellent work on the e-commerce platform. Very professional and delivered on time."
      },
      {
        developerId: "dev_004", 
        clientName: "DataViz Corp",
        projectId: 2,
        rating: 5,
        feedback: "Amazing UI/UX design skills. The dashboard looks fantastic and is very user-friendly."
      },
      {
        developerId: "dev_005",
        clientName: "HomeAuto Inc", 
        projectId: 4,
        rating: 5,
        feedback: "DevOps setup was flawless. The CI/CD pipeline saved us a lot of time."
      }
    ];

    for (const rating of ratingsList) {
      await db.insert(ratings).values(rating).returning().catch(() => null);
    }

    // Seed advanced features data
    await seedAdvancedFeatures();

    console.log("Database seeding completed successfully!");
    return true;

  } catch (error) {
    console.error("Error seeding database:", error);
    return false;
  }
}

// Add sample data for advanced features
async function seedAdvancedFeatures() {
  try {
    console.log("🔧 Seeding advanced features...");

    // Import storage after the schema imports
    const { storage } = await import('./storage');

    // Time tracking entries
    const timeEntries = [
      {
        userId: "dev_001",
        projectId: 1,
        description: "Frontend development for user dashboard",
        startTime: new Date("2025-01-10T09:00:00Z"),
        endTime: new Date("2025-01-10T13:00:00Z"),
        totalHours: 4,
        hourlyRate: "60.00",
        totalAmount: "240.00",
        isApproved: true,
      },
      {
        userId: "dev_002",
        projectId: 2,
        description: "API design and implementation",
        startTime: new Date("2025-01-09T10:00:00Z"),
        endTime: new Date("2025-01-09T16:00:00Z"),
        totalHours: 6,
        hourlyRate: "70.00",
        totalAmount: "420.00",
        isApproved: true,
      },
    ];

    for (const entry of timeEntries) {
      await storage.createTimeEntry(entry);
    }

    // Knowledge base articles
    const articles = [
      {
        title: "React Best Practices Guide",
        content: "A comprehensive guide to React development best practices including component organization, state management, and performance optimization. This covers hooks, context, component patterns, and more...",
        category: "Development",
        tags: ["react", "javascript", "frontend", "best-practices"],
        isPublic: true,
        authorId: "dev_001",
        views: 45,
      },
      {
        title: "Client Communication Guidelines",
        content: "Essential guidelines for professional client communication including email templates, meeting protocols, and project updates. Learn how to manage expectations and deliver clear updates...",
        category: "Client Communication",
        tags: ["communication", "client", "professional"],
        isPublic: false,
        authorId: "admin_001",
        views: 23,
      },
    ];

    for (const article of articles) {
      await storage.createKnowledgeArticle(article);
    }

    // Invoices
    const invoices = [
      {
        invoiceNumber: "INV-001",
        clientName: "TechStart Inc",
        clientEmail: "billing@techstart.com",
        projectId: 1,
        amount: "5000.00",
        taxAmount: "500.00",
        totalAmount: "5500.00",
        description: "E-commerce platform development - Phase 1",
        dueDate: new Date("2025-02-10"),
        status: "sent" as const,
      },
      {
        invoiceNumber: "INV-002",
        clientName: "Innovation Labs",
        clientEmail: "accounts@innovationlabs.com",
        projectId: 2,
        amount: "8000.00",
        taxAmount: "800.00",
        totalAmount: "8800.00",
        description: "Mobile app development - Complete project",
        dueDate: new Date("2025-02-15"),
        status: "draft" as const,
      },
    ];

    for (const invoice of invoices) {
      await storage.createInvoice(invoice);
    }

    // Meetings
    const meetings = [
      {
        title: "Weekly Team Standup",
        description: "Regular team sync and progress updates",
        startTime: new Date("2025-01-15T10:00:00Z"),
        endTime: new Date("2025-01-15T11:00:00Z"),
        organizerId: "admin_001",
        attendees: ["dev_001", "dev_002", "dev_003"],
        meetingLink: "https://meet.google.com/abc-def-ghi",
        projectId: 1,
      },
      {
        title: "Client Review Meeting",
        description: "Project milestone review with TechStart Inc",
        startTime: new Date("2025-01-16T14:00:00Z"),
        endTime: new Date("2025-01-16T15:30:00Z"),
        organizerId: "admin_001",
        attendees: ["dev_001", "dev_002"],
        meetingLink: "https://zoom.us/j/123456789",
        projectId: 1,
      },
    ];

    for (const meeting of meetings) {
      await storage.createMeeting(meeting);
    }

    console.log("✅ Advanced features seeded successfully!");
  } catch (error) {
    console.error("❌ Error seeding advanced features:", error);
  }
}
