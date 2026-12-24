import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import User from '../user/loginSchema.js';

const derive = promisify(scrypt);
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const salt = () => randomBytes(16).toString('hex');

export async function hashPassword(password) {
  const value = salt();
  const key = await derive(password, value, 64, options);
  return 'scrypt-v1:' + value + ':' + key.toString('hex');
}

async function verify(password, hash) {
  const parts = /^scrypt-v1:([a-f0-9]{32}):([a-f0-9]{128})$/.exec(hash || '');
  // Also perform the KDF for unknown accounts and old records without a hash.
  const key = await derive(password, parts?.[1] || salt(), 64, options);
  return !!parts && timingSafeEqual(key, Buffer.from(parts[2], 'hex'));
}

export function credentials(req, res, next) {
  const { username, password } = req.body || {};
  if (typeof username !== 'string' || !/^[A-Za-z0-9_.-]{1,64}$/.test(username) ||
      typeof password !== 'string' || !password || Buffer.byteLength(password) > 512) {
    return res.status(400).send('Invalid credentials');
  }
  next();
}

const denied = res => res.status(401).send('Invalid credentials');

export async function login(req, res) {
  const { username, password } = req.body;
  const user = await User.findOne({ username }).select('+passwordHash');
  if (!await verify(password, user?.passwordHash)) return denied(res);
  res.send('Login successful');
}

export async function register(req, res) {
  const { username, password } = req.body;
  if (password.length < 15) return res.status(400).send('Use at least 15 characters');
  try {
    await User.create({ username, passwordHash: await hashPassword(password) });
    res.status(201).send('Account created');
  } catch (err) {
    if (err.code !== 11000) throw err;
    res.status(409).send('Unable to create account');
  }
}

export async function deleteAccount(req, res) {
  const { username, password } = req.body;
  if (!/^[a-f0-9]{24}$/i.test(req.params.id)) return denied(res);
  const user = await User.findOne({ _id: req.params.id, username }).select('+passwordHash');
  if (!await verify(password, user?.passwordHash)) return denied(res);
  const result = await User.deleteOne({ _id: user._id, username, passwordHash: user.passwordHash });
  if (result.deletedCount !== 1) return denied(res);
  res.status(200).send('Account deleted');
}
