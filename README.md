# AI Resume Builder

Production-ready SaaS scaffold for generating, editing, saving, previewing, and downloading AI-assisted resumes.

## Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS and shadcn-style UI primitives
- PostgreSQL with Prisma ORM
- Auth.js credentials and Google OAuth
- OpenAI, Gemini, or OpenRouter API
- Stripe subscriptions
- React Hook Form and Zod
- React PDF export
- Private Cloudflare R2 profile photo storage

## Local Setup

1. Copy `.env.example` to `.env` and fill values.
2. Install dependencies with `npm install`.
3. Create the database and run `npm run db:migrate`.
4. Seed templates with `npm run db:seed`.
5. Run `npm run dev`.

Admin access is controlled by environment variables. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then sign in through the normal login page with those credentials. The app will create or update that account as an admin automatically. The admin can configure shared OpenAI, Gemini, or OpenRouter API access from `/admin/settings`. Users can add their own provider key and model from `/settings/ai`; user keys are used before the shared system key.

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
5. Add your custom domain: `https://buildcv.online`.
6. Enable health checks. The Dockerfile health check uses `/api/health`.

The container applies `prisma migrate deploy` and runs the idempotent seed script before starting Next.js. This creates or updates bundled templates and feature flags on each deployment.

### 3. Add Environment Variables

Copy `.env.coolify.example` into Coolify's Environment Variables developer view and replace the values.

Required variables:

```env
NODE_ENV=production
DATABASE_URL=postgresql://USER:PASSWORD@POSTGRES_INTERNAL_HOST:5432/ai_resume_builder
AUTH_SECRET=replace-with-a-long-random-secret
AUTH_URL=https://buildcv.online
NEXT_PUBLIC_APP_URL=https://buildcv.online
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-a-long-admin-password
RUN_DATABASE_MIGRATIONS=true
SEED_DATABASE=true
```

Generate `AUTH_SECRET` with:

```bash
openssl rand -base64 32
```

Keep secrets such as `DATABASE_URL`, `AUTH_SECRET`, and `AI_API_KEY` as runtime variables only. The app does not need database or API secrets during the Docker image build.

In Coolify, leave **Build Variable** disabled for runtime secrets. Enabling it causes Coolify to inject secrets as Docker build arguments and produces `SecretsUsedInArgOrEnv` warnings.

### 4. Configure Private Profile Photo Storage

Create a private Cloudflare R2 bucket and an R2 API token with object read/write access to that bucket. Do not enable a public bucket URL.

Add these runtime variables in Coolify:

```env
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_SIGNED_URL_TTL_SECONDS=300
```

Profile photos are validated from their real image contents, resized to 600 x 600, converted to optimized WebP, stripped of metadata, and stored under random user-scoped keys. PostgreSQL stores only asset references and object metadata. Private pages stream images through the authenticated app server, while PDF rendering uses short-lived R2 signed URLs.

### 5. Optional Integrations

For Google OAuth, use this callback URL:

```text
https://buildcv.online/api/auth/callback/google
```

For Google Smart Login / Google Identity Services, add these authorized JavaScript origins to the same Google OAuth Web Client:

```text
https://buildcv.online
http://localhost:3000
```

Add these variables in Coolify. `GOOGLE_CLIENT_SECRET` stays private; the client ID is safe to expose to the browser for the Google-rendered button and One Tap prompt.

```env
GOOGLE_CLIENT_ID=paste-your-google-oauth-client-id.apps.googleusercontent.com
NEXT_PUBLIC_GOOGLE_CLIENT_ID=paste-your-google-oauth-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=paste-your-google-oauth-client-secret
```

For Stripe webhooks, use:

```text
https://buildcv.online/api/payments/webhook
```

CV uploads support files up to 8 MB. Coolify's proxy normally handles this, but increase any custom proxy upload limit if you have changed the default.

### 6. Deploy

Deploy the application after the PostgreSQL resource is running. A healthy deployment should return:

```text
https://buildcv.online/api/health
```

with:

```json
{"status":"ok"}
```

If the application does not become healthy, check the container logs for missing `DATABASE_URL`, missing `AUTH_SECRET`, or PostgreSQL connection errors.

## Transactional Email

The app sends welcome emails and 10-minute password reset OTP codes through SMTP. Resend is a good fit for this setup:

1. Add and verify the sending subdomain `notifications.buildcv.online` in Resend.
2. Publish the SPF and DKIM DNS records shown by Resend.
3. Create a Resend API key and set these runtime variables in Coolify:

```env
SMTP_HOST=smtp.resend.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=resend
SMTP_PASSWORD=re_your_api_key
EMAIL_FROM=BuildCV <no-reply@notifications.buildcv.online>
EMAIL_REPLY_TO=support@buildcv.online
```

4. Add a DMARC TXT record for the sending domain, starting with a monitoring policy:

```text
Name: _dmarc.notifications.buildcv.online
Value: v=DMARC1; p=none; rua=mailto:support@buildcv.online;
```

5. Redeploy the app, register a test account, and request a password reset code. Check that both messages arrive and that SPF, DKIM, and DMARC pass in the received message headers.

Use an address on the verified sending domain for `EMAIL_FROM`. Keep `SMTP_PASSWORD` as a runtime secret, not a build variable.
