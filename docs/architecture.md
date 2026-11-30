# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: React components with React Query hooks to fetch and manage data from the API, using Bootstrap for styling. Each page (Activities, Teams, Leaderboard, Workouts) will display a loading state, error alert, or empty state while awaiting API responses.
- Logic tier decision: Express routes with TypeScript service classes handling business logic. Each endpoint validates input, queries the data layer, and returns structured responses with appropriate HTTP status codes (201 for creates, 400 for validation errors, 404 for not found).
- Data tier decision: Mongoose schemas with built-in validation for required fields, enums for activity types and fitness goals. Models will enforce referential integrity via ObjectId references to users and teams.
- Activity tracking approach: POST /api/activities validates userId and teamId as valid references, computes points from type and minutes, records occurredAt as current timestamp. GET /api/activities returns all activities with user and team data populated.
- Team management approach: POST /api/teams requires name, validates it is non-empty with 400 response, accepts optional mascot and members array. GET /api/teams returns all teams with their members populated.
- Leaderboard approach: GET /api/leaderboard uses MongoDB aggregation to group activities by team, sum points, sort descending, and add 1-based rank. Returns array of {teamName, totalPoints, rank}.
- Workout suggestions approach: GET /api/workouts/suggestions/:userEmail finds the user by email, queries their recent activities, matches a suggestion from the seeded workouts database whose focus aligns with their goal or activity patterns. Returns 404 if user not found, 200 with suggestions array on success.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — Validates Mongoose schema requirements (required fields, types, enums). **Currently failing**: User, Team, Activity, and Workout models lack required field validation. Must define validators before API can validate input.
- API command: `npm run test:api --prefix octofit-tracker/backend` — Tests endpoint behavior against contract (correct status codes, proper validation, response structure). **Currently failing**: All endpoints return 501 (not implemented); need routes that accept requests, validate input (return 400 for invalid), create records (return 201), and fetch data (return 200). Leaderboard needs aggregation; workout suggestions need activity pattern matching.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — Tests React components render correct data, handle loading/error/empty states, and call API correctly. **Currently failing**: All pages show "Implementation pending"; need components that fetch data via API client, display loading/error states, and render lists or leaderboard with accessible labels.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — Compiles TypeScript. Run after schema and route implementation.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — Compiles React and Vite. Run after component implementation.
