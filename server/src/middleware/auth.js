import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { COOKIE_NAME } from '../utils/authCookie.js';
import { unauthorized, forbidden } from '../utils/httpError.js';




export async function requireAuth(req, res, next) {
  const token = req.cookies[COOKIE_NAME];
  if (!token) throw unauthorized();

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw unauthorized('Session expired, please log in again');
  }

  const user = await User.findById(payload.id);
  if (!user) throw unauthorized();

  req.user = user;
  next();
}

export function requireManager(req, res, next) {
  if (req.user.role !== 'manager') throw forbidden('Only managers can do this');
  next();
}
