import pool from '../config/db_config.js';

export const ChangePublicVisibilityToPublic = async (req, res) => {
  const query = 'UPDATE users SET is_public=true, updated_at=CURRENT_DATE WHERE user_id=$1';
  const response = await pool.query(query, [req?.user?.user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'User not found' });
  }
  return res.status(200).json({ message: 'Visibility changed to Public' });
};

export const ChangePublicVisibilityToPrivate = async (req, res) => {
  const query = 'UPDATE users SET is_public=false, updated_at=CURRENT_DATE WHERE user_id=$1';
  const response = await pool.query(query, [req?.user?.user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'User not found' });
  }
  return res.status(200).json({ message: 'Visibility changed to Private' });
};

export const getProfile = async (req, res) => {
  const user_id = req?.user?.user_id;
  const query = `
    SELECT
      u.first_name,
      u.last_name,
      u.user_name,
      u.gender,
      u.is_active,
      u.is_public,
      u.created_at,
      u.updated_at,
      (SELECT COUNT(*)::TEXT FROM outfits o WHERE o.user_id = u.user_id) AS outfit_count,
      (SELECT COUNT(*)::TEXT FROM outfit_categories oc WHERE oc.user_id = u.user_id) AS dress_count
    FROM users u
    WHERE u.user_id = $1
  `;
  const result = await pool.query(query, [user_id]);
  if (result.rowCount === 0) {
    return res.status(404).json({ message: 'User not found' });
  }

  const { outfit_count, dress_count, ...profile } = result.rows[0];
  return res.status(200).json({
    profile,
    totalOutfits: { count: outfit_count },
    totalDresses: { count: dress_count },
  });
};
