// Runs on every Vercel deploy (see "build" in package.json): adds new tables / columns from
// prisma/schema.prisma to the live database, so code and database never get out of step.
// SAFE: without --accept-data-loss Prisma refuses any change that would delete data — then the
// deploy stops here and the current live site keeps running untouched.
// On your own computer (no VERCEL variable) it does nothing; run `npx prisma db push` yourself there.
const { execFileSync } = require('child_process');

if (!process.env.VERCEL) {
  console.log('[db-sync] not on Vercel — skipped');
  process.exit(0);
}
if (!process.env.DATABASE_URL) {
  console.error('[db-sync] DATABASE_URL is missing in Vercel → Settings → Environment Variables');
  process.exit(1);
}
try {
  execFileSync(process.execPath, [require.resolve('prisma/build/index.js'), 'db', 'push', '--skip-generate'], { stdio: 'inherit' });
  console.log('[db-sync] database is up to date');
} catch {
  console.error('[db-sync] database update FAILED — deploy stopped, the live site was not changed. See the message above.');
  process.exit(1);
}
