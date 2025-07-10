# DRY Developers - Software House Management System

## Overview

This is a comprehensive, production-ready full-stack Software House Management System for "DRY Developers." The platform combines a public marketing website with an advanced internal management suite featuring time tracking, invoice management, knowledge base, team calendar, and complete project lifecycle management. Built with modern web technologies and designed for scalability and professional use.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for development and building
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for client-side routing
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript throughout the stack
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Authentication**: Replit Auth with OpenID Connect
- **Session Management**: PostgreSQL-backed sessions with connect-pg-simple
- **File Uploads**: Multer middleware for handling file attachments

### Deployment Strategy
- **Development**: Vite dev server with HMR and Express API
- **Production**: Static files served by Express with bundled server
- **Database**: Managed PostgreSQL instance via Neon
- **Environment**: Designed for Replit deployment with cartographer integration

## Key Components

### Authentication System
- Custom username/password authentication with secure sessions
- Role-based access control (developer, admin)
- User approval workflow for new developers
- Unified authentication middleware supporting multiple auth methods

### Advanced Database Schema
- **Users**: Complete profiles with skills, ratings, earnings, and availability
- **Projects**: Full project lifecycle management with client details
- **Tasks**: Advanced task assignment with progress tracking and time estimates
- **Client Requests**: Professional client inquiry system with file attachments
- **News Articles**: Company announcements and marketing content
- **Notifications**: Real-time internal messaging system
- **Ratings**: Comprehensive performance and feedback tracking
- **Time Entries**: Detailed time tracking with automatic billing calculation
- **Invoices**: Professional billing system with tax calculations and status tracking
- **Knowledge Base**: Categorized internal documentation with search and tagging
- **Meetings**: Team calendar with video links and project integration
- **File Attachments**: Secure file management for projects and tasks
- **Testimonials**: Client feedback and public testimonial management

### User Interface
- **Landing Page**: Public marketing site with services, team, and portfolio
- **Developer Dashboard**: Task management and progress tracking
- **Admin Dashboard**: User management, project oversight, and analytics
- **Responsive Design**: Mobile-first approach with dark theme

## Data Flow

1. **Public Visitors**: Access landing page, view services, submit contact forms
2. **Authentication**: Users sign in via Replit Auth, get redirected based on role
3. **Developers**: View assigned tasks, update progress, manage profiles
4. **Administrators**: Manage users, create projects/tasks, oversee operations
5. **API Layer**: RESTful endpoints handle CRUD operations with proper authorization

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Type-safe database operations
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Accessible UI primitives
- **openid-client**: Authentication handling
- **express-session**: Session management

### Development Tools
- **tsx**: TypeScript execution for development
- **esbuild**: Production server bundling
- **@replit/vite-plugin-***: Replit-specific development tools

## Deployment Strategy

### Development Environment
```bash
npm run dev  # Starts both Vite dev server and Express API
```

### Production Build
```bash
npm run build  # Builds client and bundles server
npm start      # Runs production server
```

### Database Management
```bash
npm run db:push  # Pushes schema changes to database
```

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Session encryption key
- `REPL_ID`: Replit application identifier
- `ISSUER_URL`: OIDC provider URL

## Changelog
- July 04, 2025: Initial setup with Replit OAuth
- July 04, 2025: Complete authentication system overhaul - Added username/password login, signup forms, session management
- July 04, 2025: Full database seeding with 8 users (1 admin, 6 developers, 1 pending), 4 projects, tasks, and sample data
- July 04, 2025: Implemented light/dark theme toggle with proper contrast
- July 04, 2025: Added comprehensive API endpoints for authentication, user management, and data access
- July 04, 2025: Created production-ready deployment documentation and local setup guides

## Demo Credentials
- **Admin:** admin@drydevelopers.com / admin123
- **Developer:** alex.smith@drydevelopers.com / dev123 (and other dev accounts with dev123)

## Recent Changes
- Complete authentication system with username/password login
- Light/dark theme toggle with proper text contrast
- Comprehensive dummy data seeding
- Production deployment documentation
- Local development setup scripts
- **MAJOR ENHANCEMENT (July 04, 2025)**: Complete software house management suite with:
  * Advanced Time Tracking system with real-time timer and earnings calculation
  * Knowledge Base with categorized articles, tagging, and search functionality
  * Invoice Management with client billing, tax calculation, and status tracking
  * Team Meeting Calendar with scheduling, video links, and project integration
  * Enhanced database schema with 6 new tables for comprehensive business operations
  * Role-based navigation and feature access control
  * Professional UI components with glassmorphism design
- **FULLSTACK COMPLETION (July 10, 2025)**: Enterprise-level fullstack implementation:
  * Complete backend API endpoints for all advanced features (time tracking, knowledge base, invoices, meetings)
  * Advanced Time Tracking with real-time timer, pause/resume functionality, and earnings calculation
  * Knowledge Base with comprehensive search, filtering, categorization, and public/private article management
  * Invoice Management with tax calculation, status tracking, and professional billing workflow
  * Team Calendar with meeting scheduling, video conferencing links, and attendee management
  * All features integrated with role-based authentication and proper error handling
  * Professional UI/UX with loading states, form validation, and responsive design
  * Complete database integration with PostgreSQL and proper seed data for all modules
  * All navigation links working correctly between developer and admin interfaces
- **ADMIN PAGES COMPLETION (July 10, 2025)**: Fixed all 404 errors and completed missing admin functionality:
  * Created AdminTeamManagement page with developer approval/rejection workflow and team member management
  * Created AdminProjects page with project CRUD operations, status tracking, and budget management
  * Created AdminClientRequests page with client inquiry management, status updates, and detailed views
  * Created AdminNews page with article creation, publishing workflow, and content management
  * Added all missing API endpoints for admin functionality (news CRUD, project management, client request updates)
  * Updated App.tsx routing to handle all admin navigation links properly
  * All admin sidebar navigation links now work without 404 errors
  * Complete admin dashboard with working approve/reject buttons and task assignment functionality

## User Preferences

Preferred communication style: Simple, everyday language.