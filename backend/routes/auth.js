const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('../models/User');
const Note = require('../models/Note');
const auth = require('../middleware/auth');

// Normalize URLs
const FRONTEND_URL = (process.env.FRONTEND_URL ).replace(/\/$/, '');
const BACKEND_URL = (process.env.BACKEND_URL ).replace(/\/$/, '');
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || `${BACKEND_URL}/api/auth/google/callback`;

// Register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    if (!password || password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    if (!/[A-Z]/.test(password))
      return res.status(400).json({ message: 'Password must contain at least one uppercase letter' });

    let user = await User.findOne({ email });
    if (user) {
      // If the account was created via Google, inform the user to use Google sign-in
      if (user.authProviders && user.authProviders.includes('google') && !(user.authProviders.includes('local'))) {
        return res.status(400).json({ message: 'An account already exists with this email via Google Sign-in. Please sign in with Google or use Forgot Password to set a local password.' });
      }
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
  user = new User({ name, email, password: hashedPassword, authProviders: ['local'] });
    await user.save();

    const payload = { user: { id: user.id } };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });

    res.json({ token });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).send('Server error');
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    // If the user does not have local auth provider, prompt to use Google
    if (user.authProviders && !user.authProviders.includes('local')) {
      return res.status(400).json({ message: 'This account was registered with Google Sign-in. Please use Google login.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const payload = { user: { id: user.id } };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });

    res.json({ token });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).send('Server error');
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.error('Get user error:', err.message);
    res.status(500).send('Server error');
  }
});

// Update current user (name only)
router.put('/me', auth, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ message: 'Name is required' });
    }
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.name = name.trim();
    await user.save();
    
    const updatedUser = await User.findById(req.user.id).select('-password');
    res.json(updatedUser);
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete current user and their notes
router.delete('/me', auth, async (req, res) => {
  try {
    // Remove all notes belonging to the user
    await Note.deleteMany({ user: req.user.id });
    // Remove user
    await User.findByIdAndDelete(req.user.id);
    res.json({ message: 'Account and related notes deleted' });
  } catch (err) {
    console.error('Delete account error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// --- Google OAuth ---
// Step 1: Redirect to Google
router.get('/google', (req, res) => {
  if (!GOOGLE_CLIENT_ID) return res.status(500).send('Google OAuth not configured');

  // Get mode from query parameter (login or signup)
  // Default to 'login' for security - prevents automatic account creation
  const mode = req.query.mode || 'login';

  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: GOOGLE_REDIRECT_URI,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'consent',
    state: mode, // Pass mode as state parameter
  });

  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  res.redirect(authUrl);
});

// Step 2: Callback from Google
router.get('/google/callback', async (req, res) => {
  const code = req.query.code;
  const mode = req.query.state || 'login'; // Get mode from state parameter (default to login for security)
  if (!code) return res.redirect(`${FRONTEND_URL}/login?error=missing_code`);

  try {
    // Exchange code for access token
    const tokenResponse = await axios.post(
      'https://oauth2.googleapis.com/token',
      new URLSearchParams({
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: GOOGLE_REDIRECT_URI,
        grant_type: 'authorization_code',
      }).toString(),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    const { access_token } = tokenResponse.data;

    // Fetch user info from Google
    const userResponse = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const { email, name, picture } = userResponse.data;
    if (!email) throw new Error('Email not found from Google');

    // Find user
    let user = await User.findOne({ email });
    
    if (!user) {
      // User doesn't exist
      if (mode === 'login') {
        // Don't create account during login - reject the attempt
        return res.redirect(`${FRONTEND_URL}/login?error=not_registered`);
      }
      
      // Create new account only during signup
      const randomPassword = Math.random().toString(36).slice(-12) + 'A';
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(randomPassword, salt);

      user = new User({
        name: name || email.split('@')[0],
        email,
        password: hashed,
        profileImage: picture || null,
        authProviders: ['google'],
      });

      await user.save();
    } else {
      // User exists
      // If a local user already exists (manual signup) and doesn't have google provider,
      // do not auto-link — instead inform the user to login with their existing method.
      if (user.authProviders && user.authProviders.includes('local') && !user.authProviders.includes('google')) {
        // Redirect with explanatory error
        const message = encodeURIComponent('An account already exists with this email. Please login with email/password or link Google from your profile.');
        return res.redirect(`${FRONTEND_URL}/login?error=${message}`);
      }
      // If user exists and has google in providers, continue to sign them in below
    }

    // Create JWT token
    const payload = { user: { id: user.id } };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });

    // Redirect frontend with token
    const redirectUrl = `${FRONTEND_URL}/login?token=${encodeURIComponent(token)}`;
    res.redirect(redirectUrl);
  } catch (error) {
    console.error('Google OAuth Error:', error.response?.data || error.message || error);
    res.redirect(`${FRONTEND_URL}/login?error=oauth_error`);
  }
});

module.exports = router;

