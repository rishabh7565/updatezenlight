import app from './app.js';
import { connectDB } from './config/logindb.js';
import User from './user/loginSchema.js';

try {
  await connectDB();
  await User.init();
  app.listen(process.env.PORT || 5500, process.env.HOST || '127.0.0.1', () => {
    console.log('Account service started');
  });
} catch {
  console.error('Startup failed. Check database connectivity and configuration.');
  process.exit(1);
}
