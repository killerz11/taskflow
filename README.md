# TaskFlow — Full-Stack Task Management Platform

Production-ready full-stack application featuring a secure Express.js REST API with JWT authentication, role-based access control, and a modern Next.js frontend with real-time state management — built as a Turborepo monorepo.

## Tech Stack

### Backend
| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 20+ + TypeScript |
| Framework | Express.js |
| Database | PostgreSQL + Prisma ORM |
| Cache / Token Store | Redis (ioredis) |
| Validation | Zod (shared schemas) |
| Auth | JWT (access + refresh) + bcrypt |
| API Docs | Swagger UI (OpenAPI 3.0) |
| Security | Helmet.js + Rate Limiting |

### Frontend
| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| State Management | Zustand |
| Forms | React Hook Form + Zod |
| HTTP Client | Axios |
| UI Components | Custom components with Lucide icons |
| Notifications | Sonner (toast notifications) |

### Infrastructure
| Component | Technology |
|-----------|-----------|
| Monorepo | Turborepo + pnpm workspaces |
| Package Manager | pnpm |
| Deployment | Railway (API + DB + Redis) + Vercel (Frontend) |
| Containerization | Docker + Docker Compose |

## Project Structure

```
taskflow/
├── apps/
│   ├── api/                    # Express backend
│   │   └── src/
│   │       ├── config/         # env, redis, swagger
│   │       ├── controllers/    # Thin HTTP layer
│   │       ├── services/       # Business logic
│   │       ├── middlewares/    # auth, validate, errorHandler
│   │       ├── routes/v1/      # Versioned routes with JSDoc
│   │       └── utils/          # jwt, response, errors
│   └── web/                    # Next.js frontend
│       └── src/
│           ├── app/            # Next.js App Router pages
│           │   ├── (auth)/     # Login & Register pages
│           │   └── (dashboard)/ # Protected dashboard pages
│           ├── components/     # React components
│           │   └── ui/         # Reusable UI components
│           ├── hooks/          # Custom React hooks
│           ├── lib/            # Utilities & API client
│           ├── store/          # Zustand state management
│           └── types/          # Frontend TypeScript types
├── packages/
│   ├── db/                     # Prisma schema + client singleton
│   ├── types/                  # Shared Zod schemas + TypeScript types
│   └── config/                 # Shared TypeScript configs
├── docker-compose.yml
└── turbo.json
```

## Local Setup

### Prerequisites
- Node.js 20+
- pnpm (`npm i -g pnpm`)
- PostgreSQL running locally OR use Docker Compose
- Redis running locally OR use Docker Compose

### 1. Clone and install

```bash
git clone <repo-url>
cd taskflow
pnpm install
```

### 2. Environment variables

**Backend (.env)**
```bash
cp apps/api/.env.example apps/api/.env
```

Edit `apps/api/.env`:
```env
# Server
NODE_ENV=development
PORT=3001

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/taskflow"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_ACCESS_SECRET=your-access-secret-here
JWT_REFRESH_SECRET=your-refresh-secret-here
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:3000
```

**Frontend (.env.local)**
```bash
# Create frontend env file
touch apps/web/.env.local
```

Edit `apps/web/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
```

### 3. Database setup

```bash
# Run migrations
pnpm db:migrate

# Generate Prisma client
pnpm db:generate

# (Optional) Open Prisma Studio
pnpm db:studio
```

### 4. Start development

```bash
# Start both API and Web concurrently
pnpm dev

# Or start individually:
# API only
cd apps/api && pnpm dev

# Web only
cd apps/web && pnpm dev
```

**Access points:**
- Frontend: http://localhost:3000
- API: http://localhost:3001
- Swagger Docs: http://localhost:3001/api/docs

### Docker (alternative)

```bash
# Start all services (PostgreSQL, Redis, API, Web)
docker-compose up -d

# Run migrations inside container
docker-compose exec api npx prisma migrate deploy

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

## Frontend Features

### Pages & Routes

**Public Routes**
- `/login` - User authentication
- `/register` - New user registration

**Protected Routes** (require authentication)
- `/dashboard` - User dashboard with task overview
- `/tasks` - Task management interface with CRUD operations
- `/admin` - Admin panel for user management (ADMIN role only)

### Key Features

**Authentication & Authorization**
- JWT-based authentication with automatic token refresh
- Protected routes with role-based access control
- Persistent auth state with Zustand
- Automatic redirect on session expiry

**Task Management**
- Create, read, update, delete tasks
- Filter by status (TODO, IN_PROGRESS, DONE)
- Filter by priority (LOW, MEDIUM, HIGH)
- Search tasks by title/description
- Pagination support
- Real-time status updates

**Admin Panel** (ADMIN role only)
- View all users with task counts
- Promote/demote user roles
- Delete users and their data
- User search and filtering

**UI/UX**
- Responsive design (mobile, tablet, desktop)
- Loading states with skeleton screens
- Toast notifications for user feedback
- Form validation with real-time error messages
- Error boundaries for graceful error handling
- Accessible components following WCAG guidelines

### State Management

**Zustand Stores**
- `authStore` - User authentication state, token management
- Global state persisted to localStorage
- Automatic token refresh on API calls

**Custom Hooks**
- `useAuth` - Authentication helpers and user data
- `useTasks` - Task CRUD operations with optimistic updates
- `useDebounce` - Debounced search input

### API Integration

**Axios Client** (`lib/api.ts`)
- Automatic JWT token injection
- Request/response interceptors
- Token refresh on 401 errors
- Centralized error handling
- Request/response logging in development

**Service Layer** (`lib/service.ts`)
- Type-safe API methods
- Consistent error handling
- Response data transformation

## API Reference

Base URL: `http://localhost:3001/api/v1`

Full interactive docs: `http://localhost:3001/api/docs`

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | — | Register new user |
| POST | `/auth/login` | — | Login, receive JWT pair |
| POST | `/auth/refresh` | — | Rotate refresh token |
| POST | `/auth/logout` | ✅ | Revoke refresh token |
| GET | `/auth/me` | ✅ | Get own profile |

### Tasks

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/tasks` | ✅ | USER/ADMIN | List tasks (users see own, admins see all) |
| GET | `/tasks/:id` | ✅ | USER/ADMIN | Get task by ID |
| POST | `/tasks` | ✅ | USER/ADMIN | Create task |
| PUT | `/tasks/:id` | ✅ | USER/ADMIN | Update task (owner or admin) |
| DELETE | `/tasks/:id` | ✅ | USER/ADMIN | Delete task (owner or admin) |

### Admin (ADMIN role required)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/users` | ✅ | List all users with task counts |
| GET | `/admin/users/:id` | ✅ | Get user with their tasks |
| PATCH | `/admin/users/:id/role` | ✅ | Promote/demote user role |
| DELETE | `/admin/users/:id` | ✅ | Delete user and all their data |

### Query Parameters (GET /tasks)

| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 10, max: 100) |
| `status` | enum | `TODO` \| `IN_PROGRESS` \| `DONE` |
| `priority` | enum | `LOW` \| `MEDIUM` \| `HIGH` |
| `search` | string | Full-text search on title + description |

### Response Format

All responses follow a consistent envelope:

```json
{
  "success": true,
  "message": "Tasks fetched",
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```

Errors:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": ["Invalid email address"],
    "password": ["Must contain at least one uppercase letter"]
  }
}
```

## Security Design

- **Password hashing**: bcrypt with 12 rounds
- **JWT access tokens**: 15-minute expiry (short-lived)
- **Refresh token rotation**: every refresh issues a new pair and blacklists the old token in Redis
- **Token blacklisting**: logout immediately invalidates refresh tokens via Redis with auto-expiring TTL
- **Timing attack prevention**: dummy bcrypt hash comparison even for non-existent users
- **Input validation**: Zod on every endpoint, body limited to 10KB
- **Rate limiting**: 200 req/15min globally, 20 req/15min on auth endpoints
- **Security headers**: Helmet.js
- **CORS**: allowlisted origin only

## Scalability Notes

The service layer is completely decoupled from the HTTP transport layer. Splitting any service into its own microservice only requires extracting the service file and adding an HTTP/gRPC client — zero business logic changes.

**Horizontal scaling**: The API is fully stateless. JWT validation is self-contained and refresh token state lives in Redis (not in-memory), so any number of API instances can run behind a load balancer (nginx, AWS ALB) without sticky sessions.

**Caching**: Redis is already in the dependency graph for token blacklisting. Adding response caching for expensive list queries is a one-line `redis.setex` call in the service layer.

**Database**: Prisma uses connection pooling compatible with PgBouncer. For high traffic, dropping PgBouncer in front of PostgreSQL requires zero application code changes.

**Future modules**: Every new resource follows the same `router → controller → service → db` pattern established here. Adding `products`, `invoices`, or `notifications` is copy-paste of the task module with the new Prisma model.

**Observability path**: Morgan logging is already in place. Swapping to structured JSON logging (Winston/Pino) + shipping to a log aggregator (Datadog, Loki) is a single configuration change.

## Deployment

### Backend (Railway)

1. **Create Railway project**
   ```bash
   # Install Railway CLI
   npm i -g @railway/cli
   
   # Login and initialize
   railway login
   railway init
   ```

2. **Add services**
   - PostgreSQL database
   - Redis cache
   - API service

3. **Configure environment variables**
   Set all variables from `apps/api/.env.example` in Railway dashboard

4. **Deploy**
   ```bash
   railway up
   ```

5. **Run migrations**
   ```bash
   railway run npx prisma migrate deploy
   ```

### Frontend (Vercel)

1. **Connect repository**
   - Import project from GitHub/GitLab
   - Select `apps/web` as root directory

2. **Configure build settings**
   - Framework Preset: Next.js
   - Build Command: `cd ../.. && pnpm install && pnpm build --filter=@taskflow/web`
   - Output Directory: `apps/web/.next`

3. **Environment variables**
   ```env
   NEXT_PUBLIC_API_URL=https://your-api.railway.app/api/v1
   ```

4. **Deploy**
   - Push to main branch triggers automatic deployment
   - Preview deployments for pull requests

### Environment-Specific Configuration

**Production checklist:**
- [ ] Set `NODE_ENV=production`
- [ ] Use strong JWT secrets (32+ characters)
- [ ] Configure CORS_ORIGIN to frontend domain
- [ ] Enable SSL/TLS for database connections
- [ ] Set up Redis password authentication
- [ ] Configure rate limiting for production traffic
- [ ] Set up monitoring and logging
- [ ] Enable database connection pooling
- [ ] Configure CDN for static assets (Vercel handles this)

## Development Workflow

### Adding a New Feature

1. **Create database schema** (if needed)
   ```bash
   # Edit packages/db/prisma/schema.prisma
   pnpm db:migrate
   ```

2. **Add shared types** (if needed)
   ```bash
   # Edit packages/types/src/index.ts
   ```

3. **Backend implementation**
   - Create service in `apps/api/src/services/`
   - Create controller in `apps/api/src/controllers/`
   - Add routes in `apps/api/src/routes/v1/`
   - Add JSDoc comments for Swagger

4. **Frontend implementation**
   - Add API methods in `apps/web/src/lib/service.ts`
   - Create/update components
   - Add pages in `apps/web/src/app/`

### Running Tests

```bash
# Lint all packages
pnpm lint

# Type check
cd apps/api && pnpm lint
cd apps/web && pnpm lint
```

### Database Management

```bash
# Create a new migration
cd packages/db
npx prisma migrate dev --name your_migration_name

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Open Prisma Studio
pnpm db:studio
```

## Troubleshooting

### Common Issues

**Port already in use**
```bash
# Kill process on port 3001 (API)
lsof -ti:3001 | xargs kill -9

# Kill process on port 3000 (Web)
lsof -ti:3000 | xargs kill -9
```

**Database connection failed**
- Verify PostgreSQL is running: `pg_isready`
- Check DATABASE_URL in `.env`
- Ensure database exists: `createdb taskflow`

**Redis connection failed**
- Verify Redis is running: `redis-cli ping`
- Check REDIS_HOST and REDIS_PORT in `.env`
- Start Redis: `redis-server`

**Prisma client not generated**
```bash
pnpm db:generate
```

**Module not found errors**
```bash
# Clean install
rm -rf node_modules
pnpm install
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review API docs at `/api/docs`