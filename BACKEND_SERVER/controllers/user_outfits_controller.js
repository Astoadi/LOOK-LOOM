import { deleteOutfitImage } from '../config/cloud_config.js';
import pool from '../config/db_config.js';

export const create_outfit = async (req, res) => {
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
  const image_url = req.file?.path;
  const image_public_key = req.file?.filename;
  const image_file_type = req.file?.mimetype?.split('/')[1]?.slice(0, 10) || 'jpg';
  const user_id = req?.user?.user_id;

  if (!body || !req.file || !image_url || !image_public_key) {
    if (image_public_key) {
      await deleteOutfitImage(image_public_key).catch(() => {});
    }
    return res.status(400).json({ message: 'All fields are required' });
  }

  if (body.length > 300) {
    await deleteOutfitImage(image_public_key).catch(() => {});
    return res.status(400).json({ message: 'Outfit description must be 300 characters or fewer' });
  }

  try {
    const outfit_saving_query =
      'INSERT INTO outfits (image_url, image_public_key, image_file_type, user_id, body) VALUES ($1, $2, $3, $4, $5)';
    const response = await pool.query(outfit_saving_query, [
      image_url,
      image_public_key,
      image_file_type,
      user_id,
      body,
    ]);

    if (response.rowCount > 0) {
      return res.status(201).json({ message: 'Outfit created successfully' });
    }
    await deleteOutfitImage(image_public_key).catch(() => {});
    return res.status(500).json({ message: 'Failed to create outfit' });
  } catch (err) {
    await deleteOutfitImage(image_public_key).catch(() => {});
    throw err;
  }
};

export const get_outfit = async (req, res) => {
  const user_id = req?.user?.user_id;
  const get_outfits_query =
    'SELECT outfit_id, image_url, image_file_type, user_id, body, is_active, is_favorite, created_at, updated_at FROM outfits WHERE user_id=$1 ORDER BY outfit_id DESC';
  const response = await pool.query(get_outfits_query, [user_id]);

  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No outfit created yet' });
  }
  return res.status(200).json({ outfits: response.rows });
};

export const get_outfit_by_id = async (req, res) => {
  const outfit_id = Number(req.params?.outfit_id);
  if (!Number.isInteger(outfit_id) || outfit_id <= 0) {
    return res.status(400).json({ message: 'Valid outfit_id is required' });
  }

  const outfit_by_id_query =
    'SELECT outfit_id, image_url, image_file_type, user_id, body, is_active, is_favorite, created_at, updated_at FROM outfits WHERE outfit_id=$1 AND user_id=$2';
  const response = await pool.query(outfit_by_id_query, [outfit_id, req.user?.user_id]);

  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'Outfit not found' });
  }
  return res.status(200).json({ outfit: response.rows[0] });
};

export const get_outfit_by_body_name = async (req, res) => {
  const rawBody = typeof req.query?.body === 'string' ? req.query.body.trim() : '';
  const user_id = req?.user?.user_id;
  if (!rawBody) {
    return res.status(400).json({ message: 'Search query is required' });
  }

  const escaped = rawBody.replace(/[\\%_]/g, '\\$&');
  const name = `%${escaped}%`;
  const query =
    "SELECT outfit_id, image_url, image_file_type, user_id, body, is_active, is_favorite, created_at, updated_at FROM outfits WHERE user_id=$1 AND body ILIKE $2 ESCAPE '\\' ORDER BY outfit_id DESC";
  const response = await pool.query(query, [user_id, name]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No matching outfit' });
  }
  return res.status(200).json({ outfits: response.rows });
};

export const update_outfit_image = async (req, res) => {
  const user_id = req?.user?.user_id;
  const outfit_id = Number(req.body?.outfit_id);

  if (!req.file || !Number.isInteger(outfit_id) || outfit_id <= 0) {
    if (req.file?.filename) {
      await deleteOutfitImage(req.file.filename).catch(() => {});
    }
    return res.status(400).json({ message: 'Valid outfit_id and image are required' });
  }

  const image_url = req.file?.path;
  const image_public_key = req.file?.filename;
  const image_file_type = req.file?.mimetype?.split('/')[1]?.slice(0, 10) || 'jpg';

  const query1 =
    'SELECT image_public_key FROM outfits WHERE outfit_id=$1 AND user_id=$2';
  const response1 = await pool.query(query1, [outfit_id, user_id]);
  if (response1.rowCount === 0) {
    await deleteOutfitImage(image_public_key).catch(() => {});
    return res.status(404).json({ message: 'Outfit not found' });
  }

  const oldPublicId = response1.rows[0]?.image_public_key;
  const query2 =
    'UPDATE outfits SET image_url=$1, image_public_key=$2, image_file_type=$3, updated_at=CURRENT_DATE WHERE user_id=$4 AND outfit_id=$5';
  const response2 = await pool.query(query2, [
    image_url,
    image_public_key,
    image_file_type,
    user_id,
    outfit_id,
  ]);

  if (response2.rowCount > 0) {
    if (oldPublicId) {
      await deleteOutfitImage(oldPublicId).catch(() => {});
    }
    return res.status(200).json({ message: 'Outfit image updated' });
  }

  await deleteOutfitImage(image_public_key).catch(() => {});
  return res.status(500).json({ message: 'Problem occurred while updating image' });
};

export const update_outfit_body = async (req, res) => {
  const outfit_id = Number(req.body?.outfit_id);
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';

  if (!Number.isInteger(outfit_id) || outfit_id <= 0 || !body) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  if (body.length > 300) {
    return res.status(400).json({ message: 'Outfit description must be 300 characters or fewer' });
  }

  const user_id = req?.user?.user_id;
  const query =
    'UPDATE outfits SET body=$1, updated_at=CURRENT_DATE WHERE outfit_id=$2 AND user_id=$3';
  const response = await pool.query(query, [body, outfit_id, user_id]);
  if (response.rowCount > 0) {
    return res.status(200).json({ message: 'Outfit body updated' });
  }
  return res.status(404).json({ message: 'Outfit not found' });
};

export const delete_outfit = async (req, res) => {
  const outfit_id = Number(req.params?.outfit_id);
  if (!Number.isInteger(outfit_id) || outfit_id <= 0) {
    return res.status(400).json({ message: 'Valid outfit_id is required' });
  }

  const user_id = req?.user?.user_id;
  const query =
    'DELETE FROM outfits WHERE outfit_id=$1 AND user_id=$2 RETURNING image_public_key';
  const response = await pool.query(query, [outfit_id, user_id]);

  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'Outfit not found' });
  }

  const oldPublicId = response.rows[0]?.image_public_key;
  if (oldPublicId) {
    await deleteOutfitImage(oldPublicId).catch(() => {});
  }
  return res.status(200).json({ message: 'Outfit deleted' });
};

export const change_favorite_status = async (req, res) => {
  const { is_fav_status, outfit_id: rawOutfitId } = req.body || {};
  const outfit_id = Number(rawOutfitId);
  const user_id = req?.user?.user_id;

  if (typeof is_fav_status !== 'boolean' || !Number.isInteger(outfit_id) || outfit_id <= 0) {
    return res.status(400).json({ message: 'Provide a valid boolean status and outfit_id' });
  }

  const query = 'UPDATE outfits SET is_favorite=$1 WHERE outfit_id=$2 AND user_id=$3';
  const response = await pool.query(query, [is_fav_status, outfit_id, user_id]);
  if (response.rowCount > 0) {
    return res.status(200).json({ message: 'Favorite status changed' });
  }
  return res.status(404).json({ message: 'Outfit not found' });
};

export const change_is_active_status = async (req, res) => {
  const { is_active_status, outfit_id: rawOutfitId } = req.body || {};
  const outfit_id = Number(rawOutfitId);
  const user_id = req?.user?.user_id;

  if (typeof is_active_status !== 'boolean' || !Number.isInteger(outfit_id) || outfit_id <= 0) {
    return res.status(400).json({ message: 'Provide a valid boolean status and outfit_id' });
  }

  const query = 'UPDATE outfits SET is_active=$1 WHERE outfit_id=$2 AND user_id=$3';
  const response = await pool.query(query, [is_active_status, outfit_id, user_id]);
  if (response.rowCount > 0) {
    return res.status(200).json({ message: 'Active status changed' });
  }
  return res.status(404).json({ message: 'Outfit not found' });
};

export const get_favorite_outfits = async (req, res) => {
  const user_id = req?.user?.user_id;
  const query =
    'SELECT outfit_id, image_url, image_file_type, user_id, body, is_active, is_favorite, created_at, updated_at FROM outfits WHERE user_id=$1 AND is_favorite=TRUE ORDER BY outfit_id DESC';
  const response = await pool.query(query, [user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No outfits found' });
  }
  return res.status(200).json({ favorite_outfits: response.rows });
};
