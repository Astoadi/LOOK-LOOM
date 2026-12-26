import jwt from 'jsonwebtoken';
import pool from '../config/db_config.js';

const authenticate_user = async (req, res, next) => {
  try {
    const { auth_token } = req.cookies || {};
    if (!auth_token) {
      return res.status(401).json({ status: false, message: 'Unauthorized: No token provided' });
    }

    const decoded_user_data = jwt.verify(auth_token, process.env.JWT_SECRET);
    const user_id = decoded_user_data?.data;
    if (!user_id) {
      return res.status(401).json({ status: false, message: 'Unauthorized: Invalid token payload' });
    }

    const find_user_query =
      'SELECT user_id, user_name FROM users WHERE user_id=$1 AND is_active=TRUE';
    const response = await pool.query(find_user_query, [user_id]);

    if (response.rowCount === 0) {
      return res.status(401).json({ status: false, message: 'User not found for token' });
    }

    const user_name = response.rows[0].user_name;
    req.user = { user_id, user_name };
    next();
  } catch (e) {
    if (process.env.NODE_ENV !== 'test') console.error(e);
    return res.status(401).json({ status: false, message: 'Unauthorized: Invalid or expired token' });
  }
};

export default authenticate_user;
