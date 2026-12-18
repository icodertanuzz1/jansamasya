import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedDatabase } from './seedData.js';

async function run() {
  const reset = process.argv.includes('--reset');
  await connectDatabase();
  const result = await seedDatabase({ reset });
  console.log('[Seed] Completed successfully:', result);
  await disconnectDatabase();
}

run().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
