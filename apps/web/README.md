# TaskFlow Frontend

Next.js 14 frontend application with authentication, task management, and admin panel.

## Features

- ✅ User authentication (register/login) with JWT
- ✅ Protected dashboard with role-based access
- ✅ Full CRUD operations for tasks
- ✅ Task filtering by status, priority, and search
- ✅ Admin panel for user management
- ✅ Automatic token refresh on 401
- ✅ Toast notifications for user feedback
- ✅ Dark theme with custom design system

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + Custom CSS Variables
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod validation
- **HTTP Client**: Axios with interceptors
- **Icons**: Lucide React
- **Notifications**: Sonner

## Getting Started

1. Install dependencies (from root):
   ```bash
   pnpm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.local.example .env.local
   # Edit NEXT_PUBLIC_API_URL if needed
   ```

3. Start the development server:
   ```bash
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
apps/web/
├── src/
│   ├── app/
│   │   ├── (auth)/          # Auth pages (login, register)
│   │   ├── (dashboard)/     # Protected dashboard pages
│   │   ├── globals.css      # Global styles & CSS variables
│   │   ├── layout.tsx       # Root layout
│   │   └── page.tsx         # Root redirect
│   ├── components/
│   │   ├── AuthProvider.tsx # Auth state initializer
│   │   ├── ProtectedRoute.tsx # Route guard
│   │   └── TaskModal.tsx    # Task create/edit modal
│   ├── lib/
│   │   ├── api.ts           # Axios instance + interceptors
│   │   └── service.ts       # API service methods
│   └── store/
│       └── auth.store.ts    # Zustand auth store
├── postcss.config.js
├── tailwind.config.js
└── tsconfig.json
```

## API Integration

The frontend connects to the Express API at `http://localhost:3001/api/v1` by default.

All API calls include:
- Automatic JWT token attachment
- Token refresh on 401 responses
- Error handling with toast notifications
- Request/response interceptors

## Authentication Flow

1. User logs in → receives access + refresh tokens
2. Tokens stored in localStorage
3. Access token attached to all requests
4. On 401 error → automatically refresh token
5. On refresh failure → redirect to login

## Available Pages

- `/login` - User login
- `/register` - User registration
- `/dashboard` - Dashboard with task statistics
- `/tasks` - Task list with CRUD operations
- `/admin` - Admin panel (ADMIN role only)

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
```

## Building for Production

```bash
pnpm build
pnpm start
```

## Notes

- Tokens are stored in localStorage (for demo purposes)
- For production, consider using httpOnly cookies via API routes
- The app uses Next.js App Router with client-side rendering for auth pages
