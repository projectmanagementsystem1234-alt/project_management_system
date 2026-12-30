import 'dotenv/config';
import { connectDatabase } from './config/database.js';

const required = ['MONGODB_URI', 'SESSION_SECRET'];
const missing = required.filter(key => !process.env[key]);
if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

try {
  const { default: app } = await import('./app.js');
  await connectDatabase();
  const port = Number(process.env.PORT || 5000);
  app.listen(port, () => console.log(`ManageFlow API listening on http://localhost:${port}`));
} catch (error) {
  console.error('Failed to start ManageFlow API:', error);
  process.exit(1);
}
