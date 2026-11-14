# Hosting and real pilot preparation

## Tested runtime

Node.js 24+, one process, built-in SQLite on a persistent local volume. No compile step or external APIs are needed. `npm ci`, `npm run check`, `npm test`, and `npm start` are the main commands. Use `GET /api/health` and a browser request for readiness. SQLite and photos must survive restarts. This app is not suitable for ephemeral serverless filesystems or multiple independently writable replicas without architecture changes.

Free hosting is possible only where a provider's current free plan supports this runtime and persistent storage. Those capabilities have not been verified with a hosting provider. There is no guarantee of zero recurring hosting/storage cost; payment providers may charge shelter accounts. Domains usually renew annually. Deploying a portfolio demo is distinct from onboarding real shelters.

## Portfolio demo

Use `DEMO_MODE=true` and an isolated `DATA_DIR`. Fictional shelters cannot add payment destinations. The shared shelter sign-in has access to fictional Little Paws Haven data and its demo applications. The admin demo entry can review all demo records. Visitors must use fictional information. It is intentionally not a private multi-user sandbox. Periodically reset a disposable demo database after backing up anything worth retaining. Do not mix real users or sensitive applications into a demo instance. Use HTTPS even for the public demo.

## Real pilot

1. Use a **new**, empty persistent `DATA_DIR`; do not reuse demo data. Set `NODE_ENV=production`, `DEMO_MODE=false`, `COOKIE_SECURE=true`, and the exact `APP_ORIGIN=https://your-host`. Terminate HTTPS at a trusted reverse proxy. Configure `HOST` and `PORT` for that provider.
2. Set secure `ADMIN_EMAIL` and `ADMIN_PASSWORD` bindings before the first startup. Non-demo mode has no default admin or password recovery email service. The shared admin demo is disabled when demo mode is off. An operator must establish an account-recovery process before onboarding other staff.
3. Verify the shelter's identity and authority to use its donation account before approving it. Payment links must be issued/authorized by its provider. V1.2 keeps changed destinations pending until admin approval. The previous approved destination stays active meanwhile; an operator still has to perform the ownership check.
4. Review policies with appropriate Philippine advice. Publish a real privacy contact, retention period, and withdrawal/deletion process. Current deletion requests require operator action; there is no automatic retention cleanup. Monitor the private reports queue and provide an external contact.
5. Independently contact providers before assigning Provider-confirmed labels. The application only enforces which role may assign a label; it cannot establish the truth of a receipt, provider claim, or adopter's intentions.
6. Train staff to redact evidence, remove location metadata from animal images, keep applicant information private, separate donations from adoption decisions, and arrange screening, meetings, agreements, and follow-ups themselves.
7. Test backups and restoration, session cookies through the real HTTPS domain, provider payment links, and the full shelter-to-adopter workflow before collecting real information. Configure monitoring and an incident/contact process. Rate limits are in-memory and per direct peer address; tune the deployment proxy arrangement before wider use. No email notifications, payment reconciliation, automated fraud checks, or automated background checks are provided. Applicants save their own private status reference; it is not emailed.

## Backups

Use SQLite's backup facility (for example the `backup` export from `node:sqlite`, or SQLite CLI `.backup`) while running, or stop the process before copying the database. Do not copy only the main `.sqlite` file from a live WAL database. Back up `photos/` alongside the database and encrypt backups containing personal information. Test restoration to an isolated directory. Source-control commits do not back up ignored application data.
