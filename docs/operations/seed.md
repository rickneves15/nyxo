# Seed the admin user

Point `DATABASE_URL` at your local or disposable CI PostgreSQL database, then run these commands from the repository root:

```sh
pnpm db:migrate
pnpm db:seed
```

The seed creates an active `platform_admin` with email `admin@nyxo.local` and temporary password `changeme123`. Sign in through `POST /v1/auth/login`. **Change the temporary password on first login once password changes are available.** S1 does not provide a password change route; `GET /v1/auth/me` only reads the current session. Until you can change the password, keep the seeded account in local or disposable CI environments.

On creation the command stores a bcrypt hash (cost 12) and adds one initial session with a seven-day lifetime. No refresh credential is issued for that session; sign-in creates a separate session. Rerunning the command preserves the existing account and sessions, including any password or status changes. It also runs the existing catalog seed. Foundation CI runs `pnpm db:seed` after applying migrations.

The command also provisions the `solo-pilot` Team and its [fixed seven-stage workflow](../specs/s3-fixed-pilot-workflow.md) for the seeded operator. Rerunning it preserves the Team, membership, and workflow and stage IDs. The pilot has no workflow editing routes.
