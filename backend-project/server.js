const express = require('express');
const cors = require('cors');
const session = require('express-session');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'vcfms_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false,
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Auth middleware
const requireAuth = (req, res, next) => {
  if (req.session && req.session.user) {
    next();
  } else {
    res.status(401).json({ message: 'Unauthorized. Please log in.' });
  }
};

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/vehicles', requireAuth, require('./routes/vehicles'));
app.use('/api/drivers', requireAuth, require('./routes/drivers'));
app.use('/api/clients', requireAuth, require('./routes/clients'));
app.use('/api/bookings', requireAuth, require('./routes/bookings'));
app.use('/api/maintenance', requireAuth, require('./routes/maintenance'));

app.get('/', (req, res) => {
  res.json({ message: 'VCFMS API is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`VCFMS Backend running on http://localhost:${PORT}`);
});
