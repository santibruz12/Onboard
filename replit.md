# OnBoard HHRR - Human Resources Management System

## Overview

OnBoard HHRR is an MVP Human Resources management application designed specifically for Venezuelan companies. The application focuses on employee and contract management as its core functionality. Built as a desktop-first, modern PWA (Progressive Web App), it provides a comprehensive solution for HR departments to manage their workforce efficiently.

The system is designed with Spanish-language schemas and interfaces, reflecting its target market in Venezuela. The application emphasizes simplicity and usability while maintaining professional HR management capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## Configuración de Ejecución

La aplicación OnBoard HHRR está configurada para ejecutarse con los siguientes comandos:
- `node start-dev.js` - Comando principal que inicia backend y frontend
- `node main.js` - Script alternativo de ejecución
- `./run.sh` - Script bash de ejecución

**Estado Actual**: Aplicación completamente funcional y ejecutándose
- Backend: Puerto 3000 (Express + TypeScript)
- Frontend: Puerto 5000 (React + Vite)
- Usuario admin: V-12345678 / admin123

## Cambios Recientes (Agosto 2025)

- ✅ Configurado botón de ejecución para Replit
- ✅ Aplicación ejecutándose correctamente
- ✅ Verificados servicios backend y frontend
- ✅ Documentación de uso creada (README.md)

## System Architecture

### Frontend Architecture
- **Framework**: Next.js 14 with App Router for modern React development
- **Language**: TypeScript for type safety and better developer experience
- **Styling**: Tailwind CSS for utility-first styling with Radix UI v2 for accessible component primitives
- **PWA Capabilities**: Next-PWA configuration for installable desktop-first experience
- **State Management**: 
  - TanStack Query for server state management and caching
  - Jotai for client-side atomic state management
- **Form Handling**: React Hook Form with Zod validation for robust form management
- **UI Components**: Custom components built on Radix UI foundations
- **Notifications**: Sonner for toast notifications
- **Date Handling**: date-fns library for date manipulation

### Backend Architecture
- **API Layer**: Next.js API Routes for serverless backend functionality
- **Database ORM**: Drizzle ORM with PostgreSQL schema designed in Spanish
- **Authentication**: Supabase Auth for secure user management
- **Schema Design**: Spanish-language database schema with comprehensive enums for Venezuelan HR context

### Database Design
- **Primary Tables**: usuarios (users), gerencias (management areas), departamentos (departments)
- **Contract Management**: Support for various contract types (indefinido, determinado, temporal, proyecto)
- **Employee Lifecycle**: Complete employee management from recruitment to departure
- **Role-Based Access**: Multi-level user roles (admin, rrhh, supervisor, employee)
- **Status Tracking**: Comprehensive status enums for contracts, candidates, and processes

### Code Organization
- **Feature-Based Structure**: Organized by business domains (empleados, contratos, auth)
- **Component Architecture**: Separation of UI components, forms, and layouts
- **Type Safety**: Comprehensive TypeScript types and Zod schemas
- **Spanish Nomenclature**: All code elements follow Spanish naming conventions

### Testing Strategy
- **Unit Testing**: Vitest for component and utility testing
- **E2E Testing**: Playwright for end-to-end application testing

## External Dependencies

### Database and Backend Services
- **Supabase**: PostgreSQL database hosting and authentication services
- **Supabase Auth**: User authentication and authorization management

### Core Libraries
- **Next.js 14**: React framework with App Router
- **Drizzle ORM**: Type-safe database ORM for PostgreSQL
- **TanStack Query**: Server state management and data fetching
- **Jotai**: Atomic state management for client-side state
- **Radix UI v2**: Headless UI component library
- **Tailwind CSS**: Utility-first CSS framework

### Form and Validation
- **React Hook Form**: Performant form library
- **Zod**: Schema validation library
- **drizzle-zod**: Integration between Drizzle and Zod for schema validation

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **Sonner**: Toast notification system
- **Next-PWA**: Progressive Web App capabilities

### Development Tools
- **TypeScript**: Static type checking
- **Vitest**: Unit testing framework
- **Playwright**: End-to-end testing framework

### Platform
- **Replit**: Development and hosting platform with integrated environment configuration