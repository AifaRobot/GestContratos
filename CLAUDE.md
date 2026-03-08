# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

GestContratos — a leads, sales pipeline and AI-powered contract generation platform. The stack is:
- **Backend**: NestJS 11 + Fastify + Prisma 7 + PostgreSQL
- **Frontend**: React 19 + Vite + Tailwind CSS v4
- **AI**: OpenAI API (gpt-4o-mini) for lead scoring and RAG agent
- **Storage**: Cloudinary for uploaded documents and generated PDFs
- **Infrastructure**: Docker Compose with `dev` and `prod` profiles

## Commands

### Docker (recommended for full-stack dev)
```bash
docker compose --profile dev up --build   # start all services in dev mode
docker compose --profile prod up --build  # start all services in prod mode
```

### Backend (`cd backend`)
```bash
npm run start:dev    # watch mode (tsc --watch)
npm run start:prod   # production (node dist/main)
npm run build        # compile
npm run lint         # ESLint --fix
npm run test         # jest unit tests
npm run test:e2e     # jest e2e tests
npm run test:cov     # coverage
```

### Frontend (`cd frontend`)
```bash
npm run dev     # Vite dev server (port 5173)
npm run build   # production build
npm run preview # preview production build
npm run lint    # ESLint
```

### Prisma (`cd backend`)
```bash
npx prisma migrate dev       # create and apply a new migration
npx prisma migrate deploy    # apply pending migrations (production)
npx prisma generate          # regenerate client after schema changes
npx prisma studio            # open Prisma Studio UI
```

## Architecture

### Backend Module Structure

Modules: `auth`, `users`, `leads`, `scoring`, `documents`, `rag`, `contracts`. Each has `controller`, `service`, `module`, and `dto/` files.

**Global middleware** registered in `main.ts`:
- `ResponseWrapperInterceptor` — wraps every response body as `{ data: <payload> }`
- `OptionalJwtInterceptor` — validates JWT on any request that includes `Authorization: Bearer <token>` (throws 401 on invalid/expired tokens)
- `ClassSerializerInterceptor` — enforces `@Expose()` on response DTOs (`excludeExtraneousValues: true`)
- `GlobalHttpExceptionFilter` — normalizes error responses as `{ error: { message, status, path, timestamp } }`
- `ValidationPipe` — strips unknown fields (`whitelist: true`), rejects them (`forbidNonWhitelisted`), auto-transforms to DTO types. Optional string fields use `@Transform(({ value }) => value === '' ? undefined : value)` to convert empty strings to undefined.

**Auth pattern**: `JwtAuthGuard` (`src/auth/jwt-auth.guard.ts`) applied per-controller. JWT payload is `{ sub: userId, username, email, isAdmin }`. Child modules must NOT import `JwtModule` — `AuthModule` registers it globally.

**REQUEST-scoped services**: `LeadsService` and `ContractsService` use `@Injectable({ scope: Scope.REQUEST })` and inject `@Inject(REQUEST) req: FastifyRequest` to access `req.user.sub` as the authenticated user ID.

**Response DTOs**: All service methods return `plainToInstance(ResponseXxxDto, data, { excludeExtraneousValues: true })`. DTOs must use `@Expose()` on each field.

### Key Backend Files

| File | Purpose |
|------|---------|
| `src/prisma.service.ts` | Prisma client; fallback DB URL points to `127.0.0.1:5432/gestcontratos` |
| `src/common/pagination.ts` | `prismaPaginate()` helper + `PaginationQueryDto` |
| `src/common/cloudinary.ts` | `uploadImageBuffer()` for images, `uploadRawBuffer()` for PDFs/documents |
| `src/scoring/scoring.service.ts` | Calls OpenAI gpt-4o-mini with 10s timeout; falls back to rule-based scoring |
| `src/rag/rag.service.ts` | Keyword-based chunk search + OpenAI gpt-4o-mini for answers |
| `src/documents/documents.service.ts` | Async document processing (pdf-parse / mammoth); splits text into chunks |
| `src/contracts/contracts.service.ts` | `{{placeholder}}` replacement + pdfkit PDF generation + Cloudinary upload |

### LLM Integration

Both `ScoringService` and `RagService` call `https://api.openai.com/v1/chat/completions` with model `gpt-4o-mini`. The API key is read from `process.env.OPENAI_API_KEY`. The scoring service has a 10-second AbortController timeout with rule-based fallback.

### Database Schema

- `User` ↔ `Lead` (one-to-many, `assignedUserId`)
- `Lead` ↔ `LeadActivity` (one-to-many)
- `Lead` ↔ `Contract` (one-to-many)
- `User` ↔ `Document` (one-to-many)
- `Document` ↔ `DocumentChunk` (one-to-many)
- `User` ↔ `ContractTemplate` (one-to-many)
- Soft deletes: `Lead.isDeleted`, `ContractTemplate.isActive`

Prisma client is generated into `src/generated/prisma/` (not `node_modules`). After any schema change, run `npx prisma generate`.

### Frontend Architecture

**HTTP client**: All API calls go through `src/utils/makeResponse.js`, which:
- Reads `VITE_API_URL` from env
- Auto-attaches `Authorization: Bearer <token>` from `localStorage.session`
- On 401 response, clears session and reloads the page
- All backend responses return `{ data: ... }` — pages access data as `res.data`

**Auth state**: `AuthContext` (`src/context/AuthContext.jsx`) stores session in `localStorage` as `{ access_token, user }`. Use `useAuthContext()` to access `session`, `login`, `logout`, `register`.

**Routing**: `PrivateRoute` wrapper in `App.jsx` redirects to `/login` if no session. Public routes: `/login`, `/register`. All other routes are private.

**Services** (`src/services/`): `leadService`, `scoringService`, `documentService`, `ragService`, `contractService`, `authService`, `userService`.

**i18n**: `i18next` with `en.json` / `es.json` in `src/locales/`.

## Environment Variables

### Backend (`.env`)
```
DATABASE_URL=postgresql://admin:admin123@127.0.0.1:5432/gestcontratos
JWT_SECRET=your-secret
JWT_EXPIRES_IN=1d
PORT=8000
NODE_ENV=development
OPENAI_API_KEY=sk-...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

### Backend Docker (`.env.docker`)
```
DATABASE_URL=postgresql://admin:admin123@postgres:5432/gestcontratos
```

### Frontend (`.env`)
```
VITE_API_URL=http://localhost:8000/api
```
