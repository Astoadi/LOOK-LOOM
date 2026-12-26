import pool from '../config/db_config.js';

export const set_today_outfits_category = async (req, res) => {
  const outfit_category_id = Number(req.params?.outfit_category_id);
  if (!Number.isInteger(outfit_category_id) || outfit_category_id <= 0) {
    return res.status(400).json({ message: 'Valid outfit_category_id is required' });
  }
  const user_id = req?.user?.user_id;

  const query =
    'SELECT outfit_category_id FROM outfit_category_history WHERE user_id=$1 AND last_used_at=CURRENT_DATE';
  const response = await pool.query(query, [user_id]);
  if (response.rowCount > 0) {
    return res.status(409).json({ message: 'Today wearing already set, try updating it' });
  }

  const query2 =
    'INSERT INTO outfit_category_history (user_id, outfit_category_id, last_used_at) VALUES ($1, $2, CURRENT_DATE)';
  const response2 = await pool.query(query2, [user_id, outfit_category_id]);
  if (response2.rowCount === 0) {
    return res.status(500).json({ message: 'Internal server error' });
  }
  return res.status(200).json({ message: 'Today wearing set' });
};

export const update_today_outfits_category = async (req, res) => {
  const outfit_category_id = Number(req.params?.outfit_category_id);
  if (!Number.isInteger(outfit_category_id) || outfit_category_id <= 0) {
    return res.status(400).json({ message: 'Valid outfit_category_id is required' });
  }

  const user_id = req?.user?.user_id;
  const query =
    'UPDATE outfit_category_history SET outfit_category_id=$1 WHERE user_id=$2 AND last_used_at=CURRENT_DATE';
  const response = await pool.query(query, [outfit_category_id, user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: "Please first set today's outfit wearing" });
  }
  return res.status(200).json({ message: 'Today wearing outfit updated' });
};

export const is_today_dress_chosen = async (req, res) => {
  const query =
    'SELECT 1 FROM outfit_category_history WHERE user_id=$1 AND last_used_at=CURRENT_DATE';
  const response = await pool.query(query, [req?.user?.user_id]);
  return res.status(200).json({ status: response.rowCount > 0 });
};

export const show_history = async (req, res) => {
  const query =
    'SELECT oc.category_name, oc.outfit_category_id, och.last_used_at FROM outfit_categories oc INNER JOIN outfit_category_history och ON oc.outfit_category_id = och.outfit_category_id AND oc.user_id = och.user_id WHERE och.user_id = $1 AND och.last_used_at < CURRENT_DATE ORDER BY och.last_used_at DESC';
  const response = await pool.query(query, [req?.user?.user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No history found' });
  }
  return res.status(200).json({ outfit_category_history: response.rows });
};

export const is_this_today_outfit = async (req, res) => {
  const outfit_category_id = Number(req.params?.outfit_category_id);
  if (!Number.isInteger(outfit_category_id) || outfit_category_id <= 0) {
    return res.status(400).json({ message: 'Valid outfit_category_id is required' });
  }
  const query =
    'SELECT 1 FROM outfit_category_history WHERE outfit_category_id=$1 AND user_id=$2 AND last_used_at=CURRENT_DATE';
  const response = await pool.query(query, [outfit_category_id, req?.user?.user_id]);
  return res.status(200).json({ status: response.rowCount > 0 });
};

export const get_today_dress = async (req, res) => {
  const query = `
    SELECT oc.category_name, och.outfit_category_id
    FROM outfit_category_history och
    INNER JOIN outfit_categories oc
      ON oc.outfit_category_id = och.outfit_category_id AND oc.user_id = och.user_id
    WHERE och.user_id = $1 AND och.last_used_at = CURRENT_DATE
  `;
  const response = await pool.query(query, [req?.user?.user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No dress found for today, please set one first' });
  }
  return res.status(200).json({
    category_name: response.rows[0].category_name,
    outfit_category_id: response.rows[0].outfit_category_id,
  });
};

export const remove_today_outfit_category = async (req, res) => {
  const query =
    'DELETE FROM outfit_category_history WHERE user_id=$1 AND last_used_at=CURRENT_DATE';
  const response = await pool.query(query, [req?.user?.user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No outfit set for today. Please set one first.' });
  }
  return res.status(200).json({ message: 'Removed dress for today' });
};
