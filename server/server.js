import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './models/User.js';
import path from 'path';
import { fileURLToPath } from 'url';

// Get __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
let mongoConnected = false;
mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB connected successfully');
    mongoConnected = true;
    // Seed default admin if not exists
    await seedDefaultAdmin();
  })
  .catch((err) => {
    console.warn('⚠️  MongoDB not available - running in mock mode');
    console.warn('Error:', err.message);
  });

// Seed default admin user
async function seedDefaultAdmin() {
  try {
    const existingAdmin = await User.findOne({ email: 'admin@sommy.com' });
    if (!existingAdmin) {
      const adminUser = new User({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@sommy.com',
        password: 'admin123',
        isAdmin: true,
      });
      await adminUser.save();
      console.log('✓ Default admin account created');
    }
  } catch (error) {
    console.log('Could not seed admin:', error.message);
  }
}

// In-memory storage for mock mode
global.mockDB = {
  users: [
    {
      id: '1',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@sommy.com',
      password: 'admin123',
      phone: '',
      isAdmin: true,
    }
  ],
  products: [],
  orders: [],
};

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'SOMMY\'S PLACE - E-commerce API Server' });
});

// Import routes
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import uploadRoutes from './routes/upload.js';

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/upload', uploadRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
