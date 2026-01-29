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

## Running the Project
The application runs with `npm run dev` which starts:
- Express server on port 5000
- Vite dev server for hot reload

## Theme
The platform uses a vibrant purple/teal color scheme that's youth-friendly yet professional. Dark mode is fully supported with a toggle in the header.

## Recent Changes (January 2025)
- Initial MVP release
- Dashboard with statistics and recent activity
- Full CRUD for participants, programmes, and resources
- Responsive sidebar navigation
- Dark mode support
