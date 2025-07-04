# DRY Developers - Software House Management System

A comprehensive full-stack web application for "DRY Developers" (Don't Repeat Yourself), a university-based software house specializing in web development, AI solutions, mobile applications, and automation.

## 🚀 Features

### Public Website
- Professional landing page with animated hero section
- Services showcase (Web Development, AI Solutions, Mobile Apps, Automation)
- Team member profiles with skills and ratings
- Portfolio of completed projects
- Client request submission system
- News and announcements
- Light/Dark theme toggle

### Authentication System
- Username/password login for team members
- Role-based access control (Admin/Developer)
- New developer application system with admin approval
- Session management with PostgreSQL storage

### Developer Dashboard
- Task management and progress tracking
- Personal notifications and assignments
- Profile management
- Project collaboration tools

### Admin Dashboard
- Team member management (approve/reject applications)
- Project creation and assignment
- Task distribution and monitoring
- Client request management
- News article publishing
- Analytics and reporting

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for development and building
- **Tailwind CSS** with custom design system
- **Radix UI** primitives with shadcn/ui components
- **TanStack Query** for server state management
- **Wouter** for client-side routing
- **React Hook Form** with Zod validation

### Backend
- **Node.js** with Express.js server
- **TypeScript** throughout the stack
- **PostgreSQL** with Drizzle ORM
- **Neon Database** (serverless PostgreSQL)
- **Session-based authentication**
- **Multer** for file uploads

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL database (or Neon account)
- npm or yarn package manager

## 🔧 Local Setup

### 1. Clone and Install
```bash
git clone <repository-url>
cd dry-developers
npm install
```

### 2. Environment Setup
Create a `.env` file in the root directory:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/drydevelopers
SESSION_SECRET=your-super-secret-session-key-here
NODE_ENV=development
```

### 3. Database Setup
```bash
# Push schema to database
npm run db:push

# The application includes dummy data that gets created automatically
```

### 4. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## 👥 Demo Accounts

### Admin Account
- **Email:** admin@drydevelopers.com
- **Password:** admin123
- **Access:** Full system administration

### Developer Accounts
- **Email:** alex.smith@drydevelopers.com
- **Password:** dev123
- **Role:** Full Stack Developer

- **Email:** emma.davis@drydevelopers.com  
- **Password:** dev123
- **Role:** AI/ML Engineer

- **Email:** sophia.wilson@drydevelopers.com
- **Password:** dev123
- **Role:** UI/UX Designer

(Additional developer accounts available with same password pattern)

## 🏗 Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Route components
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utilities and configurations
├── server/                # Express backend
│   ├── db.ts             # Database connection
│   ├── storage.ts        # Data access layer
│   ├── routes.ts         # API endpoints
│   └── seed.ts           # Database seeding
├── shared/               # Shared types and schemas
│   └── schema.ts         # Drizzle database schema
└── uploads/             # File upload storage
```

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - New developer application
- `POST /api/auth/logout` - User logout
- `GET /api/auth/user` - Get current user

### Public Routes
- `GET /api/public/projects` - Published projects
- `GET /api/public/developers` - Approved team members
- `GET /api/public/news` - Published news articles

### Protected Routes (require authentication)
- `GET /api/developer/*` - Developer dashboard APIs
- `GET /api/admin/*` - Admin management APIs

## 🚀 Production Deployment

### Option 1: Replit Deployment
1. Import project to Replit
2. Set environment variables in Replit Secrets
3. Click "Deploy" button
4. Configure custom domain (optional)

### Option 2: Manual Deployment
1. **Build the application:**
```bash
npm run build
```

2. **Set production environment variables:**
```env
NODE_ENV=production
DATABASE_URL=your-production-database-url
SESSION_SECRET=your-production-session-secret
```

3. **Start production server:**
```bash
npm start
```

### Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Secret key for session encryption
- `NODE_ENV` - Environment (development/production)

## 📦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:push` - Push database schema changes

## 🎨 Customization

### Theme Configuration
The application supports light/dark themes configured in `client/src/index.css`. Colors can be customized by modifying CSS variables in the `:root` and `.dark` selectors.

### Adding New Features
1. Update database schema in `shared/schema.ts`
2. Run `npm run db:push` to apply changes
3. Add API endpoints in `server/routes.ts`
4. Create frontend components in `client/src/`

## 🤝 Team Collaboration

### Adding New Team Members
1. New developers apply through `/login` signup form
2. Admin approves applications in admin dashboard
3. Approved members gain access to developer dashboard
4. Tasks can be assigned and tracked through the system

### Project Management
- Admins create projects and assign developers
- Progress tracking with estimated vs actual hours
- Client communication through request system
- Public portfolio automatically updated

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the admin dashboard for system status
- Review API logs for debugging
- Contact system administrator

---

Built with ❤️ by DRY Developers - Don't Repeat Yourself!