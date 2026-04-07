# Smart Academic Benchmark System - System Architecture

```mermaid
flowchart LR
    U[Users] --> S[Student]
    U --> F[Faculty]
    U --> A[Admin]

    subgraph FE["Frontend - React + Vite"]
        R[React Router]
        AUTHCTX[Auth Context]
        PR[Protected Routes]
        API[API Client]

        subgraph StudentUI["Student Modules"]
            SD[Dashboard]
            SB[Benchmark]
            SA[Academics and Subjects]
            SPS[PS Analytics and Leaderboard]
            SC[Career and Support]
        end

        subgraph FacultyUI["Faculty Modules"]
            FD[Department Dashboard]
            FI[Interventions]
        end

        subgraph AdminUI["Admin Modules"]
            AD[Overview Dashboard]
            AI[Data Import and Student Create]
            AN[Analytics]
            AR[Reports]
        end
    end

    subgraph BE["Backend - Node.js + Express"]
        SERVER[server.js]
        CORS[CORS and JSON Middleware]
        ROUTES[Route Layer]
        JWT[JWT Auth and Role Guards]
        ANALYTICS[Analytics and Benchmark Engine]
        STORE[Store Layer]
        SEED[Seed Data Builder]
    end

    subgraph DATA["Data Storage"]
        JSON[(data/store.json)]
        ENTITIES[Users\nStudents\nAcademics\nSubjects\nPS Results\nActivities\nAnnouncements\nInterventions]
    end

    S --> R
    F --> R
    A --> R

    R --> PR
    PR --> AUTHCTX
    AUTHCTX --> API

    R --> SD
    R --> SB
    R --> SA
    R --> SPS
    R --> SC
    R --> FD
    R --> FI
    R --> AD
    R --> AI
    R --> AN
    R --> AR

    API -->|HTTP and Bearer Token| SERVER
    SERVER --> CORS
    CORS --> ROUTES

    ROUTES -->|/auth| JWT
    ROUTES -->|/students| JWT
    ROUTES -->|/rankings| JWT
    ROUTES -->|/admin| JWT

    JWT --> ANALYTICS
    JWT --> STORE
    STORE -->|read and update| JSON
    JSON --> ENTITIES

    STORE --> SEED
    SEED --> JSON
    ANALYTICS --> STORE

    AD -.->|institution KPIs, watchlist, interventions| ROUTES
    FD -.->|department overview and support list| ROUTES
    SD -.->|student summary, benchmark, recommendations| ROUTES
    AI -.->|create student, reset demo data| ROUTES
```

## Runtime Flow

1. Users sign in through the React frontend.
2. `/auth/login` validates credentials from the local JSON-backed store and returns a JWT.
3. The frontend stores the token in localStorage and sends it in the `Authorization` header.
4. Express middleware verifies the token and role before allowing access to student, faculty, or admin endpoints.
5. Route handlers call analytics helpers to build dashboards, rankings, benchmarks, and recommendations.
6. The store layer reads or updates `backend/data/store.json`.
7. If the JSON store is missing, seed data is generated automatically from `backend/data/seedData.js`.

## Key Architectural Notes

- The current implementation is a 3-layer application: React UI -> Express API -> file-based JSON store.
- `mongoose` and `mongodb` exist in dependencies, but the active runtime path is file storage, not MongoDB.
- Role-based access is enforced in both the frontend (`ProtectedRoute`) and backend (`requireAuth`, `requireRole`).
- The analytics layer is the main business-logic engine for rankings, summaries, readiness scoring, and recommendations.
