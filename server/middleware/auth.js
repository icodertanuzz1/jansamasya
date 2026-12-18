import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';
import { AppError } from '../utils/errors.js';

export function signToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required', 401));
    }

    const token = authHeader.slice(7).trim();
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub);

    if (!user || !user.isActive) {
      return next(new AppError('Account not found or inactive', 401));
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid or expired authentication token', 401));
    }
    next(err);
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next();
    }
    const token = authHeader.slice(7).trim();
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub);
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Public routes ignore invalid optional tokens
  }
  next();
}

export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Forbidden: insufficient role permissions', 403));
    }
    next();
  };
}

/**
 * Checks whether an official (LOCAL_ADMIN or DEPARTMENT_OFFICER) has jurisdiction
 * over a target complaint or district record.
 */
export function hasJurisdictionAccess(user, target = {}) {
  if (!user) return false;
  if (user.role === 'SUPER_ADMIN') return true;

  const userDistrict = user.jurisdiction?.district ? String(user.jurisdiction.district) : null;
  const userState = user.jurisdiction?.state ? String(user.jurisdiction.state) : null;
  const targetDistrict = target.district ? String(target.district) : null;
  const targetState = target.state ? String(target.state) : null;

  if (user.role === 'LOCAL_ADMIN') {
    if (userDistrict && targetDistrict) {
      return userDistrict === targetDistrict;
    }
    if (userState && targetState && !userDistrict) {
      return userState === targetState;
    }
    return false;
  }

  if (user.role === 'DEPARTMENT_OFFICER') {
    if (userDistrict && targetDistrict && userDistrict !== targetDistrict) {
      return false;
    }
    const userAuth = user.jurisdiction?.localAuthority ? String(user.jurisdiction.localAuthority) : null;
    const targetAuth = target.localAuthority ? String(target.localAuthority) : null;
    const assignedOfficer = target.assignedOfficer ? String(target.assignedOfficer) : null;
    if (assignedOfficer && assignedOfficer === String(user._id)) {
      return true;
    }
    if (userAuth && targetAuth) {
      return userAuth === targetAuth;
    }
    return Boolean(userDistrict && targetDistrict && userDistrict === targetDistrict);
  }

  return false;
}
