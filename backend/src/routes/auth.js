import { randomBytes, createHash } from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import User from '../models/User.js';
import PasswordReset from '../models/PasswordReset.js';
import AuditLog from '../models/AuditLog.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const limitLogin = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Too many sign-in attempts. Please wait and try again.' } });
const limitReset = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Please wait before requesting another reset link.' } });
const hashToken = token => createHash('sha256').update(token).digest('hex');
const regenerate = req => new Promise((resolve, reject) => req.session.regenerate(error => error ? reject(error) : resolve()));
const saveSession = req => new Promise((resolve, reject) => req.session.save(error => error ? reject(error) : resolve()));

router.post('/login', limitLogin, async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
    const user = await User.findOne({ email }).select('+passwordHash');
    const valid = user && user.active && await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ message: 'Email or password is incorrect.' });
    await regenerate(req);
    req.session.userId = user.id;
    req.session.role = user.role;
    req.session.cookie.maxAge = req.body.rememberMe ? 7 * 24 * 60 * 60 * 1000 : 8 * 60 * 60 * 1000;
    await saveSession(req);
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) { next(error); }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: { id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role } });
});

router.put('/profile', requireAuth, async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!name || !email) return res.status(400).json({ message: 'Name and email are required.' });
    if (await User.exists({ email, _id: { $ne: req.user._id } })) return res.status(409).json({ message: 'This email address already belongs to another account.' });
    const user = await User.findByIdAndUpdate(req.user._id, { $set: { name, email } }, { new: true, runValidators: true });
    await AuditLog.create({ action: 'Administrator profile updated', details: 'The administrator name or email address was changed.', actor: user._id });
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) { next(error); }
});

router.post('/change-password', requireAuth, async (req, res, next) => {
  try {
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');
    if (newPassword.length < 10) return res.status(400).json({ message: 'Choose a password with at least 10 characters.' });
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user || !await bcrypt.compare(currentPassword, user.passwordHash)) return res.status(400).json({ message: 'Current password is incorrect.' });
    user.passwordHash = await bcrypt.hash(newPassword, 12); user.mustChangePassword = false; await user.save();
    await AuditLog.create({ action: 'Account password changed', details: 'The administrator changed the account password.', actor: user._id });
    res.json({ message: 'Password updated successfully.' });
  } catch (error) { next(error); }
});

router.post('/logout', (req, res, next) => {
  if (!req.session) return res.sendStatus(204);
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie(process.env.SESSION_NAME || 'manageflow.sid', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
    res.sendStatus(204);
  });
});

router.post('/forgot-password', limitReset, async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const genericMessage = 'If an account exists for this email, a password reset link is on its way.';
    if (!email) return res.status(400).json({ message: 'Email address is required.' });
    const user = await User.findOne({ email, active: true });
    if (!user) return res.json({ message: genericMessage });

    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await PasswordReset.deleteMany({ user: user._id });
    await PasswordReset.create({ user: user._id, tokenHash: hashToken(token), expiresAt });
    const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').split(',').map(value => value.trim());
    const requestOrigin = req.get('origin');
    const frontendOrigin = process.env.FRONTEND_RESET_URL || (allowedOrigins.includes(requestOrigin) ? requestOrigin : allowedOrigins[0]);
    const resetUrl = `${frontendOrigin}/reset-password?token=${encodeURIComponent(token)}`;
    try {
      if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
        const transport = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: String(process.env.SMTP_SECURE).toLowerCase() === 'true', auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } });
        await transport.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: user.email, subject: 'Reset your ManageFlow password', text: `Use this link within 30 minutes to reset your password: ${resetUrl}`, html: `<p>Use this link within 30 minutes to reset your ManageFlow password:</p><p><a href="${resetUrl}">Reset password</a></p>` });
      } else if (process.env.NODE_ENV !== 'production') {
        console.info(`[ManageFlow development reset link] ${resetUrl}`);
      } else {
        console.error('Password reset email requested but SMTP is not configured.');
      }
    } catch (mailError) {
      console.error('Password reset email could not be delivered:', mailError.message);
    }
    res.json({ message: genericMessage });
  } catch (error) { next(error); }
});

router.post('/reset-password/:token', limitReset, async (req, res, next) => {
  try {
    const password = String(req.body.password || '');
    if (password.length < 10) return res.status(400).json({ message: 'Choose a password with at least 10 characters.' });
    const reset = await PasswordReset.findOne({ tokenHash: hashToken(String(req.params.token)), expiresAt: { $gt: new Date() } });
    if (!reset) return res.status(400).json({ message: 'This reset link is invalid or has expired.' });
    const passwordHash = await bcrypt.hash(password, 12);
    await User.updateOne({ _id: reset.user }, { $set: { passwordHash, mustChangePassword: false } });
    await PasswordReset.deleteMany({ user: reset.user });
    res.json({ message: 'Your password has been reset. You can now sign in.' });
  } catch (error) { next(error); }
});

export default router;
