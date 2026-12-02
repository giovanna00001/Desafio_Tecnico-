require('dotenv').config();
const db = require('./db');
const app = require('./app');

const port = process.env.PORT || 3000;

async function start() {
  await db.migrate.latest();
  if (process.env.SEED === 'true') {
    const [{ count }] = await db('users').count('id');
    if (Number(count) === 0) await db.seed.run();
  }
  app.listen(port, () => console.log(`API running on port ${port} - docs at /api-docs`));
}

start().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
