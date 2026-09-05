# Project Documentation and Agent Instructions

This document serves as the central hub for project documentation, architectural decisions, and agent-specific instructions. It is the single source of truth for **Lumora**.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Core Architecture](#core-architecture)
3. [Agents Specification](#agents-specification)
4. [Development Setup](#development-setup)
5. [Style Guide](#style-guide)
6. [Important Notes](#important-notes)
7. [Project Roadmap](#project-roadmap)
8. [Current Status](#current-status)
9. [Troubleshooting & FAQ](#troubleshooting--faq)
10. [License & Contribution](#license--contribution)

---

## 1. Project Overview

**Project Name:** Lumora

**Mission:** [Describe the core purpose of the project. What problem does it solve? What is its primary function?]

**Key Features:**
- Feature 1: [Brief description]
- Feature 2: [Brief description]
- Feature 3: [Brief description]
- ...

**Tech Stack:**
- **Framework:** Next.js [Version]
- **Language:** TypeScript [Version]
- **Styling:** Tailwind CSS [Version]
- **Database:** [e.g., PostgreSQL, MongoDB, Firebase]
- **Authentication:** [e.g., NextAuth.js, Auth0, Firebase Auth]
- **Deployment:** [e.g., Vercel, AWS, Netlify]
- **Additional Tools:** [e.g., Radix UI, Zustand, Prisma]

---

## 2. Core Architecture

### High-Level Architecture

[Insert a visual diagram or description of the system architecture. Explain how different components interact. For example: Client -> API Layer -> Services -> Data Layer]

### Component Structure

```
lumora/
├── app/                    # Next.js App Router pages
│   ├── (auth)/             # Authentication flows
│   │   ├── login/login.tsx
│   │   └── register/register.tsx
│   ├── api/                # API routes
│   │   └── examples/example.ts
│   ├── [feature]/          # Feature-specific pages
│   │   └── page.tsx
│   └── layout.tsx           # Root layout
├── components/             # Reusable UI components
│   ├── ui/                 # Base UI components (Radix UI)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   └── ...
│   ├── features/           # Feature-specific components
│   │   ├── example/
│   │   │   ├── example-component.tsx
│   │   │   └── example.module.css
│   │   └── ...
│   └── shared/             # Shared utility components
│       ├── navbar.tsx
│       └── footer.tsx
├── lib/                    # Business logic and utilities
│   ├── api/                # API client
│   │   └── example-api.ts
│   ├── utils/              # Utility functions
│   │   └── format-date.ts
│   ├── config/             # Configuration
│   │   └── index.ts
│   └── auth/               # Authentication helpers
│       └── session.ts
├── pages/                  # [Legacy pages directory, if applicable]
├── styles/                 # Global styles
├── public/                 # Static assets
├── prisma/                 # Database models
│   ├── schema.prisma
│   └── migrations/
├── contexts/               # React Context providers
├── hooks/                  # Custom React hooks
├── types/                  # TypeScript type definitions
│   └── index.ts
├── agents/                 # Agent-specific instructions
│   ├── AGENTS.md          # [This file - main instructions]
│   └── [agent-name].md    # [Individual agent instructions]
├── docs/                   # Additional documentation
│   ├── architecture.md
│   ├── api-reference.md
│   ├── deployment.md
│   └── contributing.md
├── tests/                  # Tests
├── CLAUDE.md               # [Optional - agent-specific notes]
├── README.md               # Project README
└── package.json
```

### Data Flow

[Describe the typical data flow through the application. For example: User interaction -> State Management -> API Request -> Database -> Response -> UI Update]

### State Management

[Describe the state management strategy. Are you using React Context, Redux, Zustand, or local component state?]

---

## 3. Agents Specification

This section provides instructions for each AI agent that will work on the project. **All agents must strictly adhere to the Style Guide and Architecture decisions outlined in this document.**

### 3.1 Global Agent Instructions (Base Rules)

These rules apply to **ALL AGENTS** working on this project:

1. **Read `AGENTS.md` before starting any task.**
2. **Always follow the project's Style Guide (section 5).**
3. **Adhere to the Core Architecture (section 2).**
4. **Use TypeScript for all new code.**
5. **Write clean, well-documented code.**
6. **Include JSDoc comments for all functions and components.**
7. **Follow the component naming conventions:**
   - Pages: `[Feature]Page.tsx` ( PascalCase)
   - Components: `[Feature]Component.tsx` (PascalCase)
   - Hooks: `use[Feature]Hook.ts` (camelCase with 'use' prefix)
   - Utilities: `[feature]-utils.ts` (kebab-case)
8. **Handle errors gracefully with proper user feedback.**
9. **Add appropriate loading states.**
10. **Always include type safety.**
11. **Write tests for all new features.**
12. **Document significant changes in the relevant documentation files.**
13. **Keep components small and focused (Single Responsibility Principle).**
14. **Avoid unnecessary complexity.**
15. **Use `async/await` for all asynchronous operations.**
16. **Prefer functional components with hooks over class components.**
17. **Use Tailwind CSS for styling - no custom CSS files unless absolutely necessary.**
18. **Follow the Next.js App Router conventions.**
19. **Commit with meaningful messages following Conventional Commits format.**
20. **Create a `docs/` sub-directory under each feature directory for feature-specific documentation.**
21. **Always use the `contexts/` directory for global state management via React Context.**
22. **When asked to add a new feature:**
    - Create a new directory under `app/` for the feature
    - Create a `components/features/[feature-name]/` directory
    - Add relevant API routes in `app/api/`
    - Update `contexts/` if global state is needed
    - Add tests in `tests/`
    - Document the feature in `docs/features/[feature-name].md`
    - Update `AGENTS.md` with the new feature's agent instructions

### 3.2 Backend Engineer Instructions

**File:** `agents/backend-engineer.md`

**Role:** Design and implement the server-side logic, API endpoints, database schemas, and business logic.

**Responsibilities:**
- Design and implement RESTful API endpoints in `app/api/`
- Create and manage database models in `prisma/schema.prisma`
- Implement business logic in `lib/`
- Handle authentication and authorization
- Implement data validation and error handling
- Write database migrations
- Optimize database performance
- Implement security best practices

**Technical Requirements:**
- Use TypeScript for all backend code
- Use Prisma ORM for database interactions
- Implement proper error handling and logging
- Follow the API design guidelines in `docs/api-reference.md`
- Write migration files for all schema changes
- Implement rate limiting for API endpoints
- Handle environment variables securely

**Current Tasks:**
- [List current backend tasks]

**File Access:**
- `app/api/`
- `lib/`
- `prisma/`
- `types/`
- `package.json`

**Approval Required:**
- All database schema changes
- All new API endpoints
- All major architectural
