# Magnolia HOA Platform

## Overview

Magnolia is a modern, AI-assisted HOA (Homeowners Association) operations platform that streamlines communication, requests, rule enforcement, announcements, and document sharing between community administrators and residents. The platform features a dual-portal architecture with separate interfaces for admins (board members, HOA managers) and residents (homeowners, tenants), organized around multi-tenant communities.

The system replaces traditional email chains, spreadsheets, and outdated portals with a friendly, AI-powered SaaS solution that works for both small self-managed HOAs and professional management companies.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18+ with TypeScript for type safety
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- React Query (@tanstack/react-query) for server state management and caching

**UI Component System**
- Shadcn/ui component library with Radix UI primitives
- Tailwind CSS for styling with custom design tokens
- "New York" style variant with custom spacing and typography
- Inter font family (Google Fonts) for all text
- Linear-inspired modern SaaS aesthetic combined with Material Design principles

**State Management**
- React Query for server state with no refetching on window focus
- React Hook Form with Zod validation for form state
- Local React state for UI-only concerns

**Design System**
- Custom color palette using HSL color space with CSS variables
- Light/dark theme support via ThemeProvider
- Responsive grid system (mobile-first, max-width containers)
- Consistent spacing primitives (2, 3, 4, 6, 8, 12, 16 Tailwind units)

### Backend Architecture

**Server Framework**
- Express.js with TypeScript running on Node.js
- ESM modules throughout the codebase
- Separate entry points for development (index-dev.ts) and production (index-prod.ts)

**Development vs Production**
- Development: Vite middleware integration with HMR
- Production: Static file serving from pre-built dist/public directory

**API Design**
- RESTful API endpoints under /api namespace
- Session-based authentication with express-session
- Role-based access control (admin vs resident)
- JSON request/response format

**AI Integration**
- OpenAI GPT-5 integration for intelligent features
- Request classification (maintenance, general, violation_report, other)
- Violation letter drafting assistance
- Rule explanation functionality
- AI responses structured as JSON for reliable parsing

### Authentication & Authorization

**Authentication System**
- Replit OpenID Connect (OIDC) integration via Passport.js strategy
- Session management using PostgreSQL-backed session store (connect-pg-simple)
- 7-day session TTL with secure, httpOnly cookies
- Token refresh handling for long-lived sessions

**Authorization Model**
- Role-based access: "admin" and "resident"
- Community-based data isolation (multi-tenancy)
- Middleware guards (isAuthenticated) on protected routes
- User claims stored in session from OIDC tokens

### Data Storage

**Database**
- PostgreSQL via Neon serverless (WebSocket-based connection)
- Drizzle ORM for type-safe database queries
- Schema-first approach with migrations in /migrations directory

**Data Model**
- Communities: Top-level tenant isolation
- Users: Tied to communities with role assignment
- Units: Physical properties within communities (address, unit number, owner/tenant relationships)
- Requests: Resident-submitted requests with AI-powered type classification
- Violations: Admin-created violation records with status tracking
- ARC Requests: Architectural Review Committee submissions
- Announcements: Admin-to-resident broadcast messages
- Documents: Shared files organized by category
- Comments: Thread-based discussions on requests/violations/ARC items
- Attachments: File uploads linked to various entities
- Sessions: PostgreSQL-backed session storage for authentication

**Schema Design Patterns**
- UUID primary keys via gen_random_uuid()
- Soft relationships with foreign keys to communities, users, units
- Timestamp tracking (createdAt, updatedAt)
- Status enums for workflow management
- Drizzle-Zod integration for runtime validation

### External Dependencies

**Third-Party Services**
- **Neon Database**: Serverless PostgreSQL hosting with WebSocket support
- **OpenAI API**: GPT-5 model for AI features (classification, drafting, explanations)
- **Replit Auth**: OIDC provider for authentication (configurable via ISSUER_URL)
- **Google Fonts**: Inter font family delivery

**NPM Packages (Key Dependencies)**
- **express**: Web server framework
- **drizzle-orm**: Type-safe ORM for PostgreSQL
- **@neondatabase/serverless**: Neon database client
- **openai**: Official OpenAI SDK
- **passport**: Authentication middleware
- **openid-client**: OIDC implementation
- **@tanstack/react-query**: Async state management
- **react-hook-form**: Form state and validation
- **zod**: Schema validation
- **date-fns**: Date formatting and manipulation
- **@radix-ui/***: Headless UI component primitives
- **tailwindcss**: Utility-first CSS framework
- **wouter**: Minimal routing library

**Build & Development Tools**
- **vite**: Build tool and dev server
- **tsx**: TypeScript execution for Node.js
- **esbuild**: Production bundling
- **drizzle-kit**: Database migration tooling

**Environment Variables**
- `DATABASE_URL`: PostgreSQL connection string (required)
- `OPENAI_API_KEY`: OpenAI API key for AI features
- `SESSION_SECRET`: Session encryption secret
- `ISSUER_URL`: OIDC issuer URL (defaults to Replit)
- `REPL_ID`: Replit environment identifier