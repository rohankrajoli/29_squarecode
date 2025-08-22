# WebAudit Pro

## Overview

WebAudit Pro is a comprehensive web application auditing platform that performs automated security, performance, SEO, and accessibility scans of websites. The application provides a user-friendly interface to initiate scans, monitor progress in real-time, and view detailed audit results with actionable insights.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and component-based development
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, modern UI design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for REST API endpoints
- **Language**: TypeScript for type safety across the entire application
- **API Design**: RESTful endpoints for scan management with real-time progress tracking
- **Business Logic**: Modular service architecture with dedicated audit engine for website analysis

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Structured tables for audit scans, progress tracking, and issue management
- **Session Storage**: In-memory storage for development with interface for easy migration to persistent storage

### Authentication & Authorization
- **Basic Auth Support**: Optional HTTP Basic Authentication for scanning protected websites
- **Session Management**: Built-in session handling for user interactions

### Audit Engine
- **Browser Automation**: Playwright for headless browser testing and analysis
- **Multi-Category Analysis**: 
  - Security vulnerability scanning
  - Performance metrics collection
  - SEO optimization analysis
  - Accessibility compliance checking
- **Risk Profiling**: Configurable audit depth based on website type (general, e-commerce, banking)
- **Progress Tracking**: Real-time progress updates with detailed step-by-step feedback

### Development Environment
- **Hot Reload**: Vite development server with HMR for rapid iteration
- **Type Safety**: Full TypeScript coverage with strict compiler settings
- **Code Organization**: Monorepo structure with shared types and schemas
- **Path Aliases**: Configured import aliases for clean, maintainable code structure

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL database for production deployment
- **Drizzle Kit**: Database migration and schema management tools

### UI Components
- **Radix UI**: Headless component primitives for accessible UI elements
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Utility for component variant management

### Development Tools
- **Playwright**: Browser automation for website auditing capabilities
- **React Hook Form**: Form state management with validation
- **Date-fns**: Date manipulation and formatting utilities

### Deployment Platform
- **Replit**: Development environment with integrated deployment pipeline
- **Replit Plugins**: Runtime error overlay and development tools integration