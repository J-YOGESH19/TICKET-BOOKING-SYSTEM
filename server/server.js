require('dotenv').config();
const express = require('express');
const cors = require('cors');
const setupDatabase = require('./setup_db');

const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const bookingRoutes = require('./routes/bookings');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Setup Database and default admin
setupDatabase();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
/* SETUP INSTRUCTIONS 
# 1. Run the SQL CREATE TABLE statements in MySQL (handled automatically by setup_db.js)
# 2. cd server → npm install → create .env → npm run dev
# 3. cd client → npm install → npm start
# Default admin: email = admin@college.com, password = Admin@123 (seeded on first run)
*/
  console.log(`Server running on port ${PORT}`);
});
