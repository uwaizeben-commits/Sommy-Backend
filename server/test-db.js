import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

async function testConnection() {
  console.log('Testing MongoDB connection...');
  console.log('URI:', process.env.MONGODB_URI ? 'FOUND (hidden for security)' : 'NOT FOUND');
  
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('SUCCESS: MongoDB connected successfully.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('FAILURE: Could not connect to MongoDB.');
    console.error('Error details:', err.message);
    process.exit(1);
  }
}

testConnection();
