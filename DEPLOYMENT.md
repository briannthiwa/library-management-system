# Deployment Guide

## Status

The application has not been deployed from this repository yet. Do not treat the URLs below as live; record the actual public URLs and any issues resolved after deployment.

| Component | Suggested host | Public URL |
| :--- | :--- | :--- |
| API | Render Web Service | Pending deployment |
| PostgreSQL | Render PostgreSQL or another managed PostgreSQL provider | Pending deployment |
| Client | Vercel static deployment | Pending deployment |

## API and database

1. Create a PostgreSQL database and keep its credentials private.
2. Create a Render Web Service for this repository with `api/` as the root directory.
3. Configure the service:
   - Build command: `npm ci && npx prisma generate && npm run build`
   - Start command: `npx prisma migrate deploy && npm run start:prod`
   - Health-check path: `/`
4. Set these environment variables in the hosting dashboard:
   - `DATABASE_URL`: the runtime PostgreSQL connection string.
   - `DIRECT_URL`: a direct PostgreSQL connection string for Prisma migrations.
   - `JWT_SECRET`: a randomly generated secret with at least 32 characters.
   - `CLIENT_URL`: the exact public client origin, without a trailing slash.
5. Confirm the API responds at `/` and that the configured database migrations have been applied.

`prisma migrate deploy` applies committed migrations and does not create or reset migrations. Do not use `prisma migrate dev` against production.

## Client

1. Import the repository into Vercel and set the project root directory to `client/`.
2. Set the build command to `npm run build` and the output directory to `dist`.
3. Set `VITE_API_URL` to the deployed API base URL, with no trailing slash.
4. Deploy the client, then set the API's `CLIENT_URL` to the final client origin and redeploy/restart the API if needed.

## Initial data and production safety

The seed script clears existing `Review`, `Book`, `Genre`, and `User` records before adding demo data. Only run it against a fresh, disposable database when you intentionally want the sample data. Do not run it against a populated production database. Review and replace demo credentials before exposing any seeded accounts publicly.

## Verification checklist

- [ ] Migrations applied successfully on the production database.
- [ ] API public URL and client public URL recorded in the root README.
- [ ] Client catalog loads data from the deployed API.
- [ ] Registration/login work and authenticated booking requests reach the API.
- [ ] An overlapping booking displays the API conflict message.
- [ ] CORS allows the deployed client origin and does not allow unintended origins.
- [ ] Screenshots show the deployed version, not a different local build.

## Deployment record

Complete this section after deploying. Record issues that occurred and how they were resolved; do not claim a deployment until it is publicly reachable.

| Date | Component | Deployment URL | Issue and resolution |
| :--- | :--- | :--- | :--- |
| Pending | API | Pending | Pending |
| Pending | Client | Pending | Pending |
