import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { isDbConnected, getMemoryStore } from '../utils/memoryStore.js';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route. No token provided.',
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'salonperks_super_secret_jwt_key_2026_luxury_beauty'
    );

    let user = null;
    if (isDbConnected()) {
      user = await User.findById(decoded.id).select('-password');
    } else {
      const store = await getMemoryStore();
      user = store.users.find((u) => u._id === decoded.id || u.id === decoded.id);
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized. Invalid or expired authentication token.',
    });
  }
};
