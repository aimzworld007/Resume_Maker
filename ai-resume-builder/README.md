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
