import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  uri:
    process.env.MONGODB_URI || 'mongodb://localhost:27017/student-management',
  options: {
    // Modern MongoDB driver doesn't need these options
  },
}));
