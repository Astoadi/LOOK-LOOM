import pool from '../config/db_config.js';

const is_outfit_category_owner = async (req, res, next) => {
  try {
    const outfit_category_id = Number(req?.params?.outfit_category_id);
    if (!Number.isInteger(outfit_category_id) || outfit_category_id <= 0) {
      return res.status(400).json({ message: 'Valid outfit_category_id is required' });
    }
    const query =
      'SELECT 1 FROM outfit_categories WHERE outfit_category_id=$1 AND user_id=$2';
    const response = await pool.query(query, [outfit_category_id, req?.user?.user_id]);
    if (response.rowCount === 0) {
      return res
        .status(403)
        .json({ message: 'Unauthorized: no outfit category found for this user' });
    }
    next();
  } catch (e) {
    if (process.env.NODE_ENV !== 'test') console.error(e);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export default is_outfit_category_owner;
