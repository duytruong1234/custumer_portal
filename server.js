require('dotenv').config();
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const db = require('./config/db');
const requireAuth = require('./middleware/requireAuth');

const authRoutes = require('./routes/auth');
const portalRoutes = require('./routes/portal');
const adminRoutes = require('./routes/admin');
const PortalController = require('./controllers/portalController');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('combined'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
  name: process.env.SESSION_NAME,
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: parseInt(process.env.SESSION_MAXAGE),
    httpOnly: true,
    sameSite: 'lax'
  }
}));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/auth', authRoutes);
app.use('/portal', requireAuth, portalRoutes);
app.use('/admin', adminRoutes);

// API routes (protected)
app.use('/api', requireAuth);
app.post('/api/profile/update', PortalController.updateProfile);

// Redirect root to appropriate dashboard
app.get('/', (req, res) => {
  if (req.session.userId) {
    if (req.session.role === 'ADMIN') {
      return res.redirect('/admin/dashboard');
    }
    return res.redirect('/portal/dashboard');
  }
  res.redirect('/auth/login');
});

// 404 handler
app.use((req, res) => {
  res.status(404).send('Page not found');
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});