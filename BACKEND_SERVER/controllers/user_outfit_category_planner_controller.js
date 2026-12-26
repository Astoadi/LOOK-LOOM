import pool from '../config/db_config.js';

export const plan_outfit_category = async (req, res) => {
  const outfit_category_id = Number(req.params?.outfit_category_id);
  const plan_date = typeof req.body?.plan_date === 'string' ? req.body.plan_date.trim() : '';
  const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim() : '';

  if (!Number.isInteger(outfit_category_id) || outfit_category_id <= 0 || !plan_date || !notes) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(plan_date) || Number.isNaN(Date.parse(`${plan_date}T00:00:00Z`))) {
    return res.status(400).json({ message: 'Invalid plan_date format (expected YYYY-MM-DD)' });
  }

  const query =
    'INSERT INTO outfit_category_planner (user_id, outfit_category_id, plan_date, notes) VALUES ($1, $2, $3, $4)';
  const response = await pool.query(query, [
    req?.user?.user_id,
    outfit_category_id,
    plan_date,
    notes,
  ]);
  if (response.rowCount === 0) {
    return res.status(500).json({ message: 'Internal server error' });
  }
  return res.status(201).json({ message: 'Plan created' });
};

export const get_today_plans = async (req, res) => {
  const query =
    'SELECT * FROM outfit_category_planner WHERE user_id=$1 AND plan_date=CURRENT_DATE ORDER BY outfit_category_planner_id DESC';
  const response = await pool.query(query, [req?.user?.user_id]);
  if (response.rowCount === 0) {
    return res.status(200).json({ message: 'No plans for today' });
  }
  return res.status(200).json({ today_plans: response.rows });
};

export const get_future_plans = async (req, res) => {
  const query =
    'SELECT * FROM outfit_category_planner WHERE user_id=$1 AND plan_date > CURRENT_DATE ORDER BY plan_date ASC';
  const response = await pool.query(query, [req?.user?.user_id]);
  if (response.rowCount === 0) {
    return res.status(200).json({ message: 'No future plan set' });
  }
  return res.status(200).json({ future_plans: response.rows });
};

export const get_history = async (req, res) => {
  const query =
    'SELECT * FROM outfit_category_planner WHERE user_id=$1 AND plan_date < CURRENT_DATE ORDER BY plan_date DESC';
  const response = await pool.query(query, [req?.user?.user_id]);
  if (response.rowCount === 0) {
    return res.status(200).json({ message: 'No history plan found' });
  }
  return res.status(200).json({ history_plans: response.rows });
};

export const update_plan_date = async (req, res) => {
  const outfit_category_planner_id = Number(req.body?.outfit_category_planner_id);
  const new_plan_date =
    typeof req.body?.new_plan_date === 'string' ? req.body.new_plan_date.trim() : '';

  if (!Number.isInteger(outfit_category_planner_id) || outfit_category_planner_id <= 0 || !new_plan_date) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(new_plan_date) || Number.isNaN(Date.parse(`${new_plan_date}T00:00:00Z`))) {
    return res.status(400).json({ message: 'Invalid new_plan_date format (expected YYYY-MM-DD)' });
  }

  const query =
    'UPDATE outfit_category_planner SET plan_date=$1 WHERE outfit_category_planner_id=$2 AND user_id=$3';
  const response = await pool.query(query, [
    new_plan_date,
    outfit_category_planner_id,
    req?.user?.user_id,
  ]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No plan found' });
  }
  return res.status(200).json({ message: 'Updated plan date' });
};

export const delete_plan = async (req, res) => {
  const outfit_category_planner_id = Number(req.params?.outfit_category_planner_id);
  if (!Number.isInteger(outfit_category_planner_id) || outfit_category_planner_id <= 0) {
    return res.status(400).json({ message: 'Valid outfit_category_planner_id is required' });
  }

  const query =
    'DELETE FROM outfit_category_planner WHERE outfit_category_planner_id=$1 AND user_id=$2';
  const response = await pool.query(query, [
    outfit_category_planner_id,
    req?.user?.user_id,
  ]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No plan found' });
  }
  return res.status(200).json({ message: 'Plan deleted' });
};
