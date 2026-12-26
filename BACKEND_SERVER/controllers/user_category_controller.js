import pool from '../config/db_config.js';

export const create_category = async (req, res) => {
  const category_name =
    typeof req.body?.category_name === 'string' ? req.body.category_name.trim() : '';
  const outfits_ids = req.body?.outfits_ids;

  if (!category_name) {
    return res.status(400).json({ message: 'Category name not provided' });
  }
  if (category_name.length > 50) {
    return res.status(400).json({ message: 'Category name must be 50 characters or fewer' });
  }
  if (!Array.isArray(outfits_ids) || outfits_ids.length === 0) {
    return res.status(400).json({ message: 'Outfits must be a non-empty array' });
  }

  // Deduplicate and validate every outfit ID
  const uniqueIds = [...new Set(outfits_ids.map((id) => Number(id)))];
  if (uniqueIds.some((id) => !Number.isInteger(id) || id <= 0)) {
    return res.status(400).json({ message: 'All outfit IDs must be positive integers' });
  }

  const user_id = req?.user?.user_id;

  const query1 =
    'SELECT outfit_id FROM outfits WHERE outfit_id = ANY($1::BIGINT[]) AND user_id = $2';
  const response1 = await pool.query(query1, [uniqueIds, user_id]);
  if (response1.rowCount !== uniqueIds.length) {
    return res.status(403).json({ message: 'Some outfits are not owned by you' });
  }

  const existing = await pool.query(
    'SELECT 1 FROM outfit_categories WHERE user_id=$1 AND LOWER(category_name)=LOWER($2)',
    [user_id, category_name]
  );
  if (existing.rowCount > 0) {
    return res.status(409).json({ message: 'Category name already exists' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const insertCat = await client.query(
      'INSERT INTO outfit_categories (category_name, user_id) VALUES ($1, $2) RETURNING outfit_category_id',
      [category_name, user_id]
    );
    const new_category_id = insertCat.rows[0].outfit_category_id;

    await client.query(
      'INSERT INTO outfit_category_combo (outfit_category_id, outfit_id) SELECT $1, UNNEST($2::BIGINT[])',
      [new_category_id, uniqueIds]
    );
    await client.query('COMMIT');
    return res.status(201).json({
      message: 'Dress created successfully',
      outfit_category_id: new_category_id,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
};

export const get_user_categories = async (req, res) => {
  const user_id = req?.user?.user_id;
  const query = 'SELECT * FROM outfit_categories WHERE user_id=$1 ORDER BY outfit_category_id DESC';
  const response = await pool.query(query, [user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No category found. Please create one' });
  }
  return res.status(200).json({ categories: response.rows });
};

export const get_favorite_user_categories = async (req, res) => {
  const user_id = req?.user?.user_id;
  const query =
    'SELECT * FROM outfit_categories WHERE user_id=$1 AND is_favorite=TRUE ORDER BY outfit_category_id DESC';
  const response = await pool.query(query, [user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No favorite collections found' });
  }
  return res.status(200).json({ categories: response.rows });
};

export const change_favorite_status = async (req, res) => {
  const { is_fav_status, outfit_category_id: rawCatId } = req.body || {};
  const outfit_category_id = Number(rawCatId);

  if (typeof is_fav_status !== 'boolean' || !Number.isInteger(outfit_category_id) || outfit_category_id <= 0) {
    return res.status(400).json({ message: 'Valid boolean status and outfit_category_id are required' });
  }

  const user_id = req?.user?.user_id;
  const query =
    'UPDATE outfit_categories SET is_favorite=$1 WHERE user_id=$2 AND outfit_category_id=$3';
  const response = await pool.query(query, [is_fav_status, user_id, outfit_category_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'Outfit category not found' });
  }
  return res.status(200).json({ message: 'Status changed' });
};

export const get_outfits_for_particular_category = async (req, res) => {
  const outfit_category_id = Number(req.params?.outfit_category_id);
  if (!Number.isInteger(outfit_category_id) || outfit_category_id <= 0) {
    return res.status(400).json({ message: 'Valid outfit_category_id is required' });
  }

  const user_id = req?.user?.user_id;
  const query =
    'SELECT o.outfit_id, o.image_url, o.user_id, o.body, o.is_active, o.is_favorite, o.created_at, o.updated_at, oc.category_name FROM outfits AS o JOIN outfit_category_combo AS occ ON o.outfit_id = occ.outfit_id JOIN outfit_categories AS oc ON occ.outfit_category_id = oc.outfit_category_id WHERE occ.outfit_category_id = $1 AND o.user_id = $2 AND oc.user_id = $2';

  const response = await pool.query(query, [outfit_category_id, user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No outfits found' });
  }
  return res.status(200).json({ outfits: response.rows });
};

export const edit_outfit_category_name = async (req, res) => {
  const category_name =
    typeof req.body?.category_name === 'string' ? req.body.category_name.trim() : '';
  const outfit_category_id = Number(req.body?.outfit_category_id);

  if (!category_name || !Number.isInteger(outfit_category_id) || outfit_category_id <= 0) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  if (category_name.length > 50) {
    return res.status(400).json({ message: 'Category name must be 50 characters or fewer' });
  }

  const user_id = req?.user?.user_id;
  const query =
    'UPDATE outfit_categories SET category_name=$1, updated_at=CURRENT_DATE WHERE outfit_category_id=$2 AND user_id=$3';
  const response = await pool.query(query, [category_name, outfit_category_id, user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'Requested outfit category does not exist' });
  }
  return res.status(200).json({ message: 'Outfit category name changed' });
};

export const delete_outfit_category = async (req, res) => {
  const outfit_category_id = Number(req.params?.outfit_category_id);
  if (!Number.isInteger(outfit_category_id) || outfit_category_id <= 0) {
    return res.status(400).json({ message: 'Valid outfit_category_id is required' });
  }

  const user_id = req?.user?.user_id;
  const query =
    'DELETE FROM outfit_categories WHERE outfit_category_id=$1 AND user_id=$2';
  const response = await pool.query(query, [outfit_category_id, user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'Outfit category not found' });
  }
  return res.status(200).json({ message: 'Outfit category deleted successfully' });
};
