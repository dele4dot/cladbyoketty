# CladByOketty Internal Web Platform

## Overview

CladByOketty is a comprehensive internal web platform designed for managing a fashion business. The application provides invoice generation and tracking capabilities, financial management, job monitoring, and role-based user access control. Built as a full-stack web application, it features a luxury dark pink and white themed interface that reflects the fashion brand's identity.

The platform serves different user roles (admin, finance, support, tailor) with tailored functionality and access controls, enabling efficient business operations from invoice creation to payment tracking.

## Recent Changes (January 2025)

### Authentication System Phase - Completed ✓
- **JWT-based authentication** with secure login/registration flow
- **Role-based access control** supporting four user types (admin, finance, support, tailor)
- **Luxury-themed UI** with dark pink (#C71585) gradient backgrounds and glassmorphism effects
- **Protected routing** with role-specific page access restrictions
- **Error handling** for login failures without app crashes
- **Navigation system** with working links between dashboard and feature pages
- **Default admin account**: admin@cladbyrketty.com / Admin123! for testing
- **Placeholder functionality** for all buttons with user feedback messages
- **Responsive design** optimized for desktop, tablet, and mobile devices

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Routing**: Wouter for lightweight client-side routing with protected routes based on user roles
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Radix UI primitives with shadcn/ui components for accessible, customizable interface elements
- **Styling**: Tailwind CSS with custom CSS variables for theming, supporting both light and dark modes
- **Forms**: React Hook Form with Zod validation for robust form handling and validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript throughout the stack for consistency and type safety
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **Session Management**: In-memory storage for development with plans for database integration
- **API Design**: RESTful endpoints with consistent error handling and logging middleware

### Database Design
- **ORM**: Drizzle ORM configured for PostgreSQL with type-safe database queries
- **Database**: PostgreSQL as the primary database (configured but not yet implemented)
- **Migration System**: Drizzle Kit for database schema migrations and updates
- **Schema**: User management with role-based access control (admin, finance, support, tailor)

### Authentication & Authorization
- **Strategy**: JWT tokens with 7-day expiration for session management
- **Password Security**: bcrypt hashing with salt rounds for secure password storage
- **Role-Based Access**: Four-tier permission system (tailor, finance, support, admin)
- **Protected Routes**: Frontend route protection with role-specific access controls
- **Token Storage**: Local storage with automatic token validation and refresh handling

### Development & Build System
- **Build Tool**: Vite for fast development server and optimized production builds
- **Development**: Hot module replacement and runtime error overlay for efficient debugging
- **Production**: ESBuild for server bundling with external package handling
- **Type Checking**: TypeScript compiler for static analysis and type validation
- **Asset Management**: Vite asset pipeline with path aliases for clean imports

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Database connectivity for Neon PostgreSQL integration
- **drizzle-orm** & **drizzle-kit**: Type-safe ORM and migration tools for database management
- **express**: Web application framework for API server
- **jsonwebtoken**: JWT token generation and validation for authentication
- **bcrypt**: Password hashing and verification for security

### UI & Interaction Libraries
- **@radix-ui/***: Comprehensive set of accessible UI primitives for components
- **@tanstack/react-query**: Server state management and data fetching with caching
- **react-hook-form**: Form management with validation integration
- **@hookform/resolvers**: Form validation resolvers for Zod schema integration
- **wouter**: Lightweight routing library for single-page application navigation

### Styling & Theme System
- **tailwindcss**: Utility-first CSS framework with custom configuration
- **class-variance-authority**: Component variant management for consistent styling
- **clsx** & **tailwind-merge**: Conditional CSS class management and merging utilities

### Development Tools
- **tsx**: TypeScript execution environment for development server
- **esbuild**: Fast JavaScript bundler for production builds
- **@replit/vite-plugin-***: Replit-specific development and debugging plugins
- **postcss** & **autoprefixer**: CSS processing and vendor prefixing

### Planned External Integrations
- **jsPDF**: PDF generation for invoice documents with luxury branding
- **WhatsApp Business API**: Direct invoice sharing via WhatsApp messaging
- **Email Service** (SendGrid/Nodemailer): Email delivery for invoice distribution
- **Payment Gateway**: Integration for payment status tracking and updates