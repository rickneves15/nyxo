# Seed the admin user

Point `DATABASE_URL` at your local or disposable CI PostgreSQL database, then run these commands from the repository root:

```sh
pnpm db:migrate
pnpm db:seed
```

The seed creates an active `platform_admin` with email `admin@nyxo.local` and temporary password `changeme123`. Sign in through `POST /v1/auth/login`. **Change the temporary password on first login once password changes are available.** S1 does not provide a password change route; `GET /v1/auth/me` only reads the current session. Until you can change the password, keep the seeded account in local or disposable CI environments.

On creation the command stores a bcrypt hash (cost 12) and adds one initial session with a seven-day lifetime. No refresh credential is issued for that session; sign-in creates a separate session. Rerunning the command preserves the existing account and sessions, including any password or status changes. Foundation CI runs `pnpm db:seed` after applying migrations.

The command also provisions the `solo-pilot` Team and its [fixed seven-stage workflow](../specs/s3-fixed-pilot-workflow.md) for the seeded operator. Rerunning it preserves the Team, membership, and workflow and stage IDs. The pilot has no workflow editing routes.

The [development catalog fixture](../specs/s2-pilot-catalog.md) is `Shiranui`, with fictional English chapters numbered 1–50. Sign in and request `GET /v1/catalog/chapters` to check the fixture. Existing catalog entries remain intact, so databases seeded by older versions may still list earlier fixtures.
