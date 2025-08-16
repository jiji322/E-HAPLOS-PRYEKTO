# E-HAPLOS Sensor Monitoring Application

## Overview

E-HAPLOS is a web-based sensor monitoring application designed to connect to an ESP32-based device via Bluetooth and display real-time force-sensing resistor (FSR) and electrochemical impedance spectroscopy (EIS) sensor readings. The application provides a minimalist, user-friendly interface for medical or research purposes, featuring real-time data visualization, session recording capabilities, and PDF report generation. The name reflects its Filipino heritage with the tagline "Gawa ng Filipino Para sa Filipino" (Made by Filipinos for Filipinos).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application uses a modern React-based frontend built with:
- **Framework**: React 18 with TypeScript for type safety
- **Styling**: Tailwind CSS with Shadcn/UI component library for consistent, accessible UI components
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React Query (TanStack Query) for server state management and custom hooks for local state
- **Build Tool**: Vite for fast development and optimized production builds

The frontend follows a modular component architecture with:
- Reusable UI components in `client/src/components/ui/`
- Custom hooks for business logic (`use-sensor-data`, `use-session-recording`)
- Pages organized in `client/src/pages/`
- Shared utilities and libraries in `client/src/lib/`

### Backend Architecture
The backend is built with Express.js and follows a simple REST API pattern:
- **Framework**: Express.js with TypeScript
- **Storage Interface**: Abstracted storage layer with in-memory implementation (ready for database integration)
- **Development Setup**: Custom Vite integration for SSR and hot reloading
- **Route Structure**: Centralized route registration with API prefix convention

The backend architecture supports easy extension to database storage while maintaining a clean separation of concerns.

### Data Storage Solutions
Currently implements an in-memory storage system for user data:
- **Current**: MemStorage class for development and testing
- **Database Ready**: Drizzle ORM configured for PostgreSQL with schema definitions
- **Migration Support**: Drizzle Kit for database schema migrations
- **Schema**: User management with username/password authentication structure

### Bluetooth Integration Architecture
The application implements Web Bluetooth API for device connectivity:
- **Service Layer**: Abstracted BluetoothService interface
- **Device Support**: ESP32-based devices with custom service UUIDs
- **Data Flow**: Real-time sensor data streaming with callback-based architecture
- **Fallback**: Simulated data service for testing and development

### Real-time Data Management
Sensor data handling follows a reactive pattern:
- **Data Types**: FSR readings, EIS measurements, and diagnostic information
- **Session Recording**: Time-based data collection with start/stop functionality
- **State Management**: Custom hooks managing connection status and data flow
- **Performance**: Optimized re-rendering with proper dependency management

### PDF Report Generation
Client-side report generation system:
- **Library**: jsPDF for PDF creation
- **Data Source**: Session recordings with user information
- **Report Structure**: Formatted sensor readings, user data, and session metadata
- **Dynamic Loading**: Script injection for on-demand PDF library loading

### UI/UX Design Decisions
The interface prioritizes clarity and ease of use:
- **Design System**: Consistent Shadcn/UI components with Tailwind CSS
- **Responsive Design**: Mobile-first approach with proper viewport handling
- **Status Indicators**: Clear visual feedback for connection and sensor states
- **Accessibility**: Proper ARIA labels and keyboard navigation support

### Development and Build System
Modern development workflow with optimized build process:
- **Development**: Vite dev server with HMR and error overlay
- **Production**: Optimized builds with code splitting and tree shaking
- **TypeScript**: Strict type checking with shared types between client and server
- **Tooling**: ESBuild for server bundling, PostCSS for CSS processing

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Query for frontend state management
- **Express.js**: Backend web framework with TypeScript support
- **Vite**: Build tool and development server

### Database and ORM
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL support
- **Neon Database**: Serverless PostgreSQL database provider
- **Database Migration**: Drizzle Kit for schema management

### UI and Styling
- **Tailwind CSS**: Utility-first CSS framework
- **Shadcn/UI**: React component library built on Radix UI primitives
- **Radix UI**: Low-level UI primitives for accessibility and customization
- **Lucide React**: Icon library for consistent iconography

### Bluetooth and Device Communication
- **Web Bluetooth API**: Native browser API for device connectivity (no external dependencies)
- **Custom Service UUIDs**: ESP32 device communication protocol

### PDF Generation
- **jsPDF**: Client-side PDF generation library (dynamically loaded)

### Development Tools
- **TypeScript**: Type safety across the entire application
- **PostCSS**: CSS processing with Autoprefixer
- **Wouter**: Lightweight routing library for React

### Replit Integration
- **Replit Vite Plugins**: Development environment integration for error handling and debugging
- **Cartographer**: Code mapping for development environment