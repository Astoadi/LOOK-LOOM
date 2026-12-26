import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db_config.js';

const VALID_GENDERS = new Set(['M', 'F', 'O']);

export const is_logged_in = async (req, res) => {
  const data = req?.user;
  return res.status(200).json({ status: true, message: 'Active', data });
};

export const register = async (req, res) => {
  const first_name = typeof req.body?.first_name === 'string' ? req.body.first_name.trim() : '';
  const last_name = typeof req.body?.last_name === 'string' ? req.body.last_name.trim() : '';
  const user_name = typeof req.body?.user_name === 'string' ? req.body.user_name.trim() : '';
  const gender = typeof req.body?.gender === 'string' ? req.body.gender.trim().toUpperCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!first_name || !last_name || !user_name || !gender || !password) {
    return res.status(400).json({ message: 'All input fields are required' });
  }
  if (first_name.length > 20 || last_name.length > 20 || user_name.length > 30) {
    return res.status(400).json({ message: 'Input exceeds maximum allowed length' });
  }
  if (!VALID_GENDERS.has(gender)) {
    return res.status(400).json({ message: 'Invalid gender value' });
  }
  if (password.length < 6 || password.length > 72) {
    return res.status(400).json({ message: 'Password must be between 6 and 72 characters' });
  }

  const check_existing_user_name_query =
    'SELECT 1 FROM users WHERE LOWER(user_name)=LOWER($1)';
  const already_existing_user_name = await pool.query(check_existing_user_name_query, [user_name]);

  if (already_existing_user_name.rowCount > 0) {
    return res.status(409).json({ message: 'Username already exists' });
  }

  const hashed_password = await bcrypt.hash(password, 10);

  const register_query =
    'INSERT INTO users (first_name, last_name, user_name, gender, password) VALUES ($1, $2, $3, $4, $5)';
  const response = await pool.query(register_query, [
    first_name,
    last_name,
    user_name,
    gender,
    hashed_password,
  ]);

  if (response.rowCount > 0) {
    return res.status(201).json({ message: 'User successfully registered' });
  }
  return res.status(500).json({ message: 'Failed to register user' });
};

export const login = async (req, res) => {
  const user_name = typeof req.body?.user_name === 'string' ? req.body.user_name.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!user_name || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const if_user_name_exists_query =
    'SELECT user_id, user_name, password FROM users WHERE LOWER(user_name)=LOWER($1)';
  const response = await pool.query(if_user_name_exists_query, [user_name]);
  if (response.rowCount === 0) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  const db_hashed_password = response.rows[0].password;
  const is_password_correct = await bcrypt.compare(password, db_hashed_password);

  if (!is_password_correct) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  const auth_token = jwt.sign(
    { data: response.rows[0].user_id },
    process.env.JWT_SECRET,
    { expiresIn: '12h' }
  );

  const isProd = Number(process.env.IN_PROD) !== 0;
  res.cookie('auth_token', auth_token, {
    maxAge: 12 * 60 * 60 * 1000,
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'None' : 'Lax',
  });

  return res.status(200).json({ message: 'Login successful' });
};

export const logout = async (req, res) => {
  const isProd = Number(process.env.IN_PROD) !== 0;
  res.clearCookie('auth_token', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'None' : 'Lax',
  });

  return res.status(200).json({ message: 'Logout successful' });
};
