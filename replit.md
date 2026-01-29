# Better Youth - Creative Learning Platform

## Overview
Better Youth is a platform designed to empower young creatives by providing equitable access to resources, guidance, and opportunities in the creative economy. The platform addresses three core challenges:

1. **Safe tech adoption** - Help staff and youth navigate emerging creative tools responsibly
2. **Scalable data management** - Track programme impact and individual progress effectively
3. **Inclusive learning** - Ensure consistent engagement across virtual and onsite environments

## Current State
The MVP is complete with:
- Dashboard with key metrics and recent activity
- Participants management (add, view, delete)
- Programmes overview with category filtering
- Resources library with search and filters
- Settings page with theme toggle
- Dark mode support
- **Student Portal** with learning tracking and AI-powered mock interviews

## Project Structure

```
├── client/                  # Frontend React application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── ui/          # Shadcn UI components
│   │   │   ├── app-sidebar.tsx
│   │   │   └── theme-toggle.tsx
│   │   ├── pages/           # Page components
│   │   │   ├── dashboard.tsx
│   │   │   ├── participants.tsx
│   │   │   ├── programmes.tsx
│   │   │   ├── resources.tsx
│   │   │   ├── my-learning.tsx    # Student learning tracker
│   │   │   ├── mock-interview.tsx # AI mock interview practice
│   │   │   └── settings.tsx
│   │   ├── hooks/           # Custom React hooks
│   │   ├── lib/             # Utilities and query client
│   │   ├── App.tsx          # Main app with routing
│   │   └── index.css        # Global styles and theme
├── server/                  # Backend Express server
│   ├── routes.ts            # API route handlers
│   ├── storage.ts           # In-memory data storage
│   └── index.ts             # Server entry point
└── shared/                  # Shared types and schemas
    └── schema.ts            # Data models and Zod schemas
```

## Data Models

### Participant
- id, firstName, lastName, email, age, status, programmeId, progressPercent, joinedAt

### Programme
- id, name, description, category, duration, participantCount, status

### Resource
- id, title, description, type, category, url, isFeatured

### ProgressEntry
- id, participantId, milestone, notes, achievedAt

### LearningModule
- id, programmeId, title, description, order, estimatedHours, category (intro/core/advanced/project)

### ModuleProgress
- id, participantId, moduleId, status (not_started/in_progress/completed), startedAt, completedAt, score

### MockInterview
- id, participantId, programmeId, roleTitle, status (in_progress/completed), overallScore, createdAt, completedAt

### InterviewMessage
- id, interviewId, role (interviewer/candidate), content, timestamp, feedback, score

## API Endpoints

### Participants
- `GET /api/participants` - List all participants
- `GET /api/participants/:id` - Get single participant
- `POST /api/participants` - Create participant
- `PATCH /api/participants/:id` - Update participant
- `DELETE /api/participants/:id` - Delete participant

### Programmes
- `GET /api/programmes` - List all programmes
- `GET /api/programmes/:id` - Get single programme
- `POST /api/programmes` - Create programme
- `PATCH /api/programmes/:id` - Update programme
- `DELETE /api/programmes/:id` - Delete programme

### Resources
- `GET /api/resources` - List all resources
- `GET /api/resources/:id` - Get single resource
- `POST /api/resources` - Create resource
- `PATCH /api/resources/:id` - Update resource
- `DELETE /api/resources/:id` - Delete resource

### Progress
- `GET /api/progress?participantId=xxx` - List progress entries
- `POST /api/progress` - Create progress entry

### Learning Modules
- `GET /api/learning-modules?programmeId=xxx` - List modules for a programme
- `GET /api/learning-modules/:id` - Get single module
- `POST /api/learning-modules` - Create learning module

### Module Progress
- `GET /api/module-progress?participantId=xxx` - List progress for participant
- `POST /api/module-progress` - Start a module
- `PATCH /api/module-progress/:id` - Update progress (mark complete)

### Mock Interviews
- `GET /api/mock-interviews?participantId=xxx` - List interviews for participant
- `GET /api/mock-interviews/:id` - Get interview with messages
- `POST /api/mock-interviews` - Start new interview (AI generates first question)
- `POST /api/mock-interviews/:id/respond` - Submit answer (AI provides feedback + next question)
- `POST /api/mock-interviews/:id/complete` - End interview early

## Running the Project
The application runs with `npm run dev` which starts:
- Express server on port 5000
- Vite dev server for hot reload

## Theme
The platform uses a vibrant purple/teal color scheme that's youth-friendly yet professional. Dark mode is fully supported with a toggle in the header.

## AI Integration
The platform uses OpenAI (via Replit AI Integrations) for AI-powered mock interviews:
- Model: gpt-4o-mini
- Features: Interview question generation, answer evaluation, feedback with strengths/improvements
- No API key required - uses Replit's built-in AI integration

## Recent Changes (January 2025)
- Initial MVP release
- Dashboard with statistics and recent activity
- Full CRUD for participants, programmes, and resources
- Responsive sidebar navigation
- Dark mode support
- **Student Portal** with My Learning page (module tracking) and Mock Interview page (AI-powered practice)
- Learning modules seeded for each programme with intro/core/advanced/project categories
- Real-time interview feedback with scoring, strengths analysis, and improvement suggestions
