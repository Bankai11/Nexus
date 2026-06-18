const db = require('../config/db');

async function run() {
  try {
    console.log('Running database schema migration for Nexus Support OS...');
    await db.query(`
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS routing_decision VARCHAR(100);
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS confidence_score NUMERIC;
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS explanation TEXT;
    `);
    console.log('Tickets table successfully updated with smart routing classification columns.');
    process.exit(0);
  } catch (err) {
    console.error('CRITICAL: Table alter failed:', err.message);
    process.exit(1);
  }
}

run();
