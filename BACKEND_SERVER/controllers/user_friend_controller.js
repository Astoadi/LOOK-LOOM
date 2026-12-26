import pool from '../config/db_config.js';

export const addFriend = async (req, res) => {
  const connection_id = Number(req.body?.connection_id);
  const user_id = req?.user?.user_id;

  if (!Number.isInteger(connection_id) || connection_id <= 0) {
    return res.status(400).json({ message: 'Valid connection_id is required' });
  }
  if (connection_id === Number(user_id)) {
    return res.status(400).json({ message: 'Cannot send a connection request to yourself' });
  }

  // Verify target user exists
  const targetUser = await pool.query('SELECT 1 FROM users WHERE user_id=$1 AND is_active=TRUE', [
    connection_id,
  ]);
  if (targetUser.rowCount === 0) {
    return res.status(404).json({ message: 'Target user not found' });
  }

  const existing = await pool.query(
    'SELECT status FROM connections WHERE user_id=$1 AND connection_id=$2',
    [user_id, connection_id]
  );
  if (existing.rowCount > 0) {
    return res.status(409).json({ message: 'Request already sent' });
  }

  const response = await pool.query(
    'INSERT INTO connections (user_id, connection_id) VALUES ($1, $2)',
    [user_id, connection_id]
  );
  if (response.rowCount > 0) {
    return res.status(201).json({ message: 'Request sent' });
  }
  return res.status(500).json({ message: 'Request not sent, try again' });
};

export const AcceptRequest = async (req, res) => {
  const connection_id = Number(req.body?.connection_id);
  if (!Number.isInteger(connection_id) || connection_id <= 0) {
    return res.status(400).json({ message: 'Valid connection_id is required' });
  }

  const user_id = req?.user?.user_id;
  const response = await pool.query(
    "UPDATE connections SET status='A' WHERE connection_id=$1 AND user_id=$2 AND status='P'",
    [user_id, connection_id]
  );
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No matching pending request found' });
  }
  return res.status(200).json({ message: 'Request accepted' });
};

export const RejectRequest = async (req, res) => {
  const connection_id = Number(req.params?.connection_id);
  if (!Number.isInteger(connection_id) || connection_id <= 0) {
    return res.status(400).json({ message: 'Valid connection_id is required' });
  }

  const user_id = req?.user?.user_id;
  const response = await pool.query(
    'DELETE FROM connections WHERE connection_id=$1 AND user_id=$2',
    [user_id, connection_id]
  );
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No matching request found' });
  }
  return res.status(200).json({ message: 'Removed' });
};

export const GetFollowing = async (req, res) => {
  const user_id = req?.user?.user_id;
  const query =
    "SELECT u.user_id, u.user_name, u.first_name, u.last_name, u.gender FROM connections c INNER JOIN users u ON u.user_id = c.connection_id WHERE c.user_id = $1 AND c.status = 'A'";
  const response = await pool.query(query, [user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No following', following: [] });
  }
  return res.status(200).json({ message: 'Following list', following: response.rows });
};

export const getFollowers = async (req, res) => {
  const user_id = req?.user?.user_id;
  const query =
    "SELECT u.user_id, u.user_name, u.first_name, u.last_name, u.gender FROM connections c INNER JOIN users u ON u.user_id = c.user_id WHERE c.connection_id = $1 AND c.status = 'A'";
  const response = await pool.query(query, [user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No followers', followers: [] });
  }
  return res.status(200).json({ message: 'Followers list', followers: response.rows });
};

export const GetMyIncomingRequests = async (req, res) => {
  const user_id = req?.user?.user_id;
  const query =
    "SELECT u.user_id, u.user_name, u.first_name, u.last_name, u.gender FROM users u INNER JOIN connections c ON u.user_id = c.user_id WHERE c.connection_id = $1 AND c.status = 'P'";
  const response = await pool.query(query, [user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No requests', requests: [] });
  }
  return res.status(200).json({ message: 'Request list', requests: response.rows });
};

export const GetMySentRequests = async (req, res) => {
  const user_id = req?.user?.user_id;
  const query =
    "SELECT u.user_id, u.user_name, u.first_name, u.last_name, u.gender FROM users u INNER JOIN connections c ON u.user_id = c.connection_id WHERE c.user_id = $1 AND c.status = 'P'";
  const response = await pool.query(query, [user_id]);
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No sent requests', sent_requests: [] });
  }
  return res.status(200).json({ message: 'Sent requests list', sent_requests: response.rows });
};

export const CancelSentRequest = async (req, res) => {
  const connection_id = Number(req.params?.connection_id);
  if (!Number.isInteger(connection_id) || connection_id <= 0) {
    return res.status(400).json({ message: 'Valid connection_id is required' });
  }

  const user_id = req?.user?.user_id;
  const response = await pool.query(
    "DELETE FROM connections WHERE user_id=$1 AND connection_id=$2 AND status='P'",
    [user_id, connection_id]
  );
  if (response.rowCount === 0) {
    return res.status(404).json({ message: 'No pending sent request found' });
  }
  return res.status(200).json({ message: 'Request cancelled' });
};

export const GetFriendByUserName = async (req, res) => {
  const raw = typeof req.query?.p_u_n === 'string' ? req.query.p_u_n.trim() : '';
  if (!raw) {
    return res.status(400).json({ message: 'Search username is required', SearchResults: [] });
  }
  const username = `%${raw.replace(/[\\%_]/g, '\\$&')}%`;
  const user_id = req?.user?.user_id;
  const query =
    "SELECT user_id, user_name, first_name, last_name, gender FROM users WHERE user_name ILIKE $1 ESCAPE '\\' AND user_id <> $2 AND is_active=TRUE LIMIT 10";
  const response = await pool.query(query, [username, user_id]);
  return res.status(200).json({ SearchResults: response.rows });
};

export const getFriendorOtherProfile = async (req, res) => {
  const user_id = req?.user?.user_id;
  const pId = Number(req.params?.pId);
  if (!Number.isInteger(pId) || pId <= 0) {
    return res.status(400).json({ message: 'Invalid pId' });
  }

  // Consolidated profile + connection status + stats + today's dress metadata
  const profileQuery = `
    SELECT
      u.first_name,
      u.last_name,
      u.user_name,
      u.gender,
      u.is_active,
      u.is_public,
      u.created_at,
      u.updated_at,
      EXISTS (
        SELECT 1 FROM connections c
        WHERE c.connection_id = u.user_id AND c.user_id = $2 AND c.status = 'A'
      ) AS is_friend,
      (SELECT COUNT(*)::INT FROM outfits o WHERE o.user_id = u.user_id) AS total_outfits,
      (SELECT COUNT(*)::INT FROM outfit_categories oc WHERE oc.user_id = u.user_id) AS total_dresses,
      och.outfit_category_id AS today_dress_id,
      today_oc.category_name AS today_dress_name
    FROM users u
    LEFT JOIN outfit_category_history och
      ON och.user_id = u.user_id AND och.last_used_at = CURRENT_DATE
    LEFT JOIN outfit_categories today_oc
      ON today_oc.outfit_category_id = och.outfit_category_id AND today_oc.user_id = u.user_id
    WHERE u.user_id = $1
  `;

  const profileRes = await pool.query(profileQuery, [pId, user_id]);
  if (profileRes.rowCount === 0) {
    return res.status(404).json({ message: 'User not found' });
  }

  const row = profileRes.rows[0];
  const isFriend = Boolean(row.is_friend);

  if (!row.is_public && !isFriend && Number(user_id) !== pId) {
    return res.status(403).json({ message: 'Profile Locked - Follow First' });
  }

  let todayDresses = [];
  if (row.today_dress_id) {
    const outfitsRes = await pool.query(
      'SELECT o.outfit_id, o.image_url, o.user_id, o.body, o.is_active, o.is_favorite, o.created_at, o.updated_at, oc.category_name FROM outfits AS o JOIN outfit_category_combo AS occ ON o.outfit_id = occ.outfit_id JOIN outfit_categories AS oc ON occ.outfit_category_id = oc.outfit_category_id WHERE occ.outfit_category_id = $1 AND o.user_id = $2',
      [row.today_dress_id, pId]
    );
    todayDresses = outfitsRes.rows;
  }

  return res.status(200).json([
    {
      isFriend,
      TodayDressName: row.today_dress_name || 'Not Set',
      TodayDressId: row.today_dress_id || null,
      TodayDresses: todayDresses,
      ProfileDetails: {
        first_name: row.first_name,
        last_name: row.last_name,
        user_name: row.user_name,
        gender: row.gender,
        is_active: row.is_active,
        is_public: row.is_public,
        created_at: row.created_at,
        updated_at: row.updated_at,
      },
      TotalOutfits: row.total_outfits ?? 0,
      TotalDresses: row.total_dresses ?? 0,
    },
  ]);
};

export const checkPendingStatusOfOtherProfile = async (req, res) => {
  const pId = Number(req.params?.pId);
  if (!Number.isInteger(pId) || pId <= 0) {
    return res.status(400).json({ message: 'Valid pId is required' });
  }
  const query =
    "SELECT 1 FROM connections WHERE user_id=$1 AND connection_id=$2 AND status='P'";
  const response = await pool.query(query, [req?.user?.user_id, pId]);
  return res.status(200).json({ status: response.rowCount > 0 });
};
