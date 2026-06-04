# AI Resume Builder

Production-ready SaaS scaffold for generating, editing, saving, previewing, and downloading AI-assisted resumes.

## Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS and shadcn-style UI primitives
- PostgreSQL with Prisma ORM
- Auth.js credentials and Google OAuth
- OpenAI API
- Stripe subscriptions
- React Hook Form and Zod
- React PDF export

## Local Setup

1. Copy `.env.example` to `.env` and fill values.
2. Install dependencies with `npm install`.
3. Create the database and run `npm run db:migrate`.
4. Seed templates with `npm run db:seed`.
5. Run `npm run dev`.

## Deployment

Deploy to Vercel, set every environment variable from `.env.example`, and use `npm run db:deploy` during release.

## Coolify VPS Deployment

This repository includes a production `Dockerfile`, a container health check, automatic Prisma migrations, and idempotent template seeding for Coolify.

### 1. Create PostgreSQL in Coolify

1. Create a new project and production environment.
2. Add a PostgreSQL database resource.
3. Keep the database private unless you specifically need public access.
4. Copy the database's internal connection URL for `DATABASE_URL`.
5. Configure automatic database backups in Coolify.

The application and PostgreSQL resource should be in the same Coolify project/environment so the internal database URL is reachable from the application container.

### 2. Create the Application

1. Add this Git repository as a new Coolify application.
2. Select the **Dockerfile** build pack.
3. Set the Dockerfile location to `/Dockerfile`.
4. Set **Port Exposes** to `3000`.
5. Add your custom domain, for example `https://resume.example.com`.
6. Enable health checks. The Dockerfile health check uses `/api/health`.

The container applies `prisma migrate deploy` and runs the idempotent seed script before starting Next.js. This creates or updates bundled templates and feature flags on each deployment.

### 3. Add Environment Variables

Copy `.env.coolify.example` into Coolify's Environment Variables developer view and replace the values.

Required variables:

```env
NODE_ENV=production
DATABASE_URL=postgresql://USER:PASSWORD@POSTGRES_INTERNAL_HOST:5432/ai_resume_builder
AUTH_SECRET=replace-with-a-long-random-secret
AUTH_URL=https://resume.example.com
NEXT_PUBLIC_APP_URL=https://resume.example.com
RUN_DATABASE_MIGRATIONS=true
SEED_DATABASE=true
```

Generate `AUTH_SECRET` with:

```bash
openssl rand -base64 32
```

Keep secrets such as `DATABASE_URL`, `AUTH_SECRET`, and `OPENAI_API_KEY` as runtime variables only. The app does not need database or API secrets during the Docker image build.

In Coolify, leave **Build Variable** disabled for runtime secrets. Enabling it causes Coolify to inject secrets as Docker build arguments and produces `SecretsUsedInArgOrEnv` warnings.

### 4. Optional Integrations

For Google OAuth, use this callback URL:

```text
https://resume.example.com/api/auth/callback/google
```

For Stripe webhooks, use:

```text
https://resume.example.com/api/payments/webhook
```

CV uploads support files up to 8 MB. Coolify's proxy normally handles this, but increase any custom proxy upload limit if you have changed the default.

### 5. Deploy

Deploy the application after the PostgreSQL resource is running. A healthy deployment should return:

```text
https://resume.example.com/api/health
```

with:

```json
{"status":"ok"}
```

If the application does not become healthy, check the container logs for missing `DATABASE_URL`, missing `AUTH_SECRET`, or PostgreSQL connection errors.
