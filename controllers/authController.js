const User = require('../models/User');
const jwt = require('jsonwebtoken');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already in use' });

    const user = await User.create({ name, email, password });
    const token = signToken(user._id);
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });

    const token = signToken(user._id);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me  (requires valid JWT)
exports.getMe = async (req, res) => {
  const u = req.user;
  res.json({ id: u._id, name: u.name, email: u.email, role: u.role });
};

// PATCH /api/auth/me  (requires valid JWT)
exports.updateMe = async (req, res) => {
  try {
    const { name, email, password, currentPassword } = req.body;

    if (!name && !email && !password)
      return res.status(400).json({ message: 'No valid fields provided to update' });

    // Email or password change always requires current password verification
    const needsCurrentPassword = Boolean(email || password);
    const user = await User.findById(req.user._id).select(needsCurrentPassword ? '+password' : '');
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (needsCurrentPassword) {
      if (!currentPassword)
        return res.status(400).json({ message: 'Current password is required to change email or password' });

      const valid = await user.comparePassword(currentPassword);
      if (!valid)
        return res.status(401).json({ message: 'Current password is incorrect' });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password;

    // Use save() rather than findByIdAndUpdate so the User model's
    // pre('save') hook runs and hashes the new password. findByIdAndUpdate
    // bypasses document middleware, which was writing plaintext passwords.
    await user.save();

    res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
