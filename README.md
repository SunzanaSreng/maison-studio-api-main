# Maison Studio API

A TypeScript-based REST API built with [Bun](https://bun.sh) and [Elysia](https://elysiajs.com), using PostgreSQL for data storage.

## Features

- ✅ TypeScript support with Bun runtime
- ✅ JWT-based authentication (Bearer tokens)
- ✅ PostgreSQL database with schema migrations
- ✅ Password hashing with bcryptjs
- ✅ CORS enabled
- ✅ Hot-reload development server

## Prerequisites

- [Bun](https://bun.sh) installed
- PostgreSQL running locally or accessible
- Node.js 18+ (for tools compatibility)

## Setup

### 1. Install Dependencies

```bash
bun install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/maison_studio
JWT_SECRET=your-super-secret-jwt-key-change-in-production
PORT=3000
NODE_ENV=development
```

### 3. Create PostgreSQL Database

```sql
-- Connect to PostgreSQL as admin user
createdb maison_studio

-- Or if using psql:
-- \c postgres
-- CREATE DATABASE maison_studio;
```

### 4. Run Development Server

```bash
bun run dev
```

The server will automatically initialize the database schema on startup.

Server runs at: `http://localhost:3000`

## API Endpoints

### Authentication Routes

#### Register

```
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "role": "designer"  // optional: admin, designer, personnel (default: designer)
}

Response (201):
{
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "user@example.com",
    "role": "designer"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Login

```
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response (200):
{
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "user@example.com",
    "role": "designer"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Logout

```
POST /auth/logout

Response (200):
{
  "message": "Logged out successfully"
}
```

#### Get Current User (Protected)

```
GET /auth/me
Authorization: Bearer <token>

Response (200):
{
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "user@example.com",
    "role": "designer"
  }
}
```

### Other Routes

#### Health Check

```
GET /health

Response (200):
{
  "status": "ok"
}
```

#### Test Protected Endpoint

```
GET /test-protected
Authorization: Bearer <token>

Response (200):
{
  "message": "Hello John Doe, you are authenticated",
  "user": { ... }
}
```

## Database Schema

### Users Table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'designer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Sessions Table

```sql
CREATE TABLE sessions (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Project Structure

```
src/
├── index.ts           # Main server entry point
├── db/
│   ├── connection.ts  # PostgreSQL connection
│   └── schema.ts      # Database initialization
├── routes/
│   └── auth.ts        # Authentication endpoints
├── middleware/
│   └── auth.ts        # Authentication middleware
└── utils/
    └── auth.ts        # Auth utilities (JWT, bcrypt)
```

## Development

- `bun run dev` - Start development server with hot-reload
- `bun run start` - Start production server
- `bun run build` - Build for production

## Adding New Routes

1. Create a new file in `src/routes/`
2. Export a new Elysia instance with your routes
3. Import and use it in `src/index.ts`:

```typescript
import { yourRoutes } from "./routes/your-routes";

const app = new Elysia()
	.use(authMiddleware)
	.use(authRoutes)
	.use(yourRoutes) // Add here
	.listen(PORT);
```

## Environment Variables

| Variable     | Description                          | Required |
| ------------ | ------------------------------------ | -------- |
| DATABASE_URL | PostgreSQL connection string         | Yes      |
| JWT_SECRET   | Secret key for signing JWTs          | Yes      |
| PORT         | Server port (default: 3000)          | No       |
| NODE_ENV     | Environment (development/production) | No       |

## Security Considerations

1. Change `JWT_SECRET` in production to a strong random value
2. Use HTTPS in production
3. Implement rate limiting for auth endpoints
4. Consider adding email verification for registration
5. Implement refresh tokens for better security
6. Add password reset functionality
7. Implement account lockout after failed login attempts

## License

MIT
