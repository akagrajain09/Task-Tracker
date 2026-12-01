import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { badRequest, unauthorized } from '../utils/httpError.js';
import { setAuthCookie, clearAuthCookie } from '../utils/authCookie.js';


export async function register(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw badRequest('Name, email and password are required');
  if (password.length < 6) throw badRequest('Password must be at least 6 characters');

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role: 'member' });

  setAuthCookie(res, user);
  res.status(201).json(user);
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) throw badRequest('Email and password are required');

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw unauthorized('Wrong email or password');

  setAuthCookie(res, user);
  res.json(user);
}

export function logout(req, res) {
  clearAuthCookie(res);
  res.json({ ok: true });
}

export function me(req, res) {
  res.json(req.user);
}
