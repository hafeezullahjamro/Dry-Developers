# DRY Developers - Software House Management System

## Overview

This is a full-stack web application for "DRY Developers," a university-based software house that specializes in web development, AI solutions, mobile applications, and automation. The system serves as both a public-facing landing page and an internal management platform for developers and administrators.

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
- Uses Replit's OpenID Connect for user authentication
- Session persistence through PostgreSQL sessions table
- Role-based access control (developer, admin)
- User approval workflow for new developers

### Database Schema
- **Users**: Core user profiles with roles, skills, and status tracking
- **Projects**: Public and internal project management
- **Tasks**: Assignment and tracking system for developers
- **Client Requests**: Public inquiry form submissions
- **News Articles**: Company announcements and updates
- **Notifications**: Internal messaging system
- **Ratings**: Developer performance tracking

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

## User Preferences

Preferred communication style: Simple, everyday language.