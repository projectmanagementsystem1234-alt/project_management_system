import User from '../models/User.js';

export async function requireAuth(req, res, next) {
  try {
    if (!req.session?.userId) return res.status(401).json({ message: 'Please sign in to continue.' });
    const user = await User.findById(req.session.userId).select('_id name email role active');
    if (!user || !user.active) {
      req.session.destroy(() => {});
      return res.status(401).json({ message: 'Your session is no longer active.' });
    }
    req.user = user;
    next();
  } catch (error) { next(error); }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Administrator access is required.' });
  next();
}
