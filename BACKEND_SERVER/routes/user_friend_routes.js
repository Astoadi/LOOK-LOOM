import express from 'express';
import authenticate_user from '../Middlewares/authenticate_user.js';
import {
  AcceptRequest,
  CancelSentRequest,
  GetFollowing,
  GetFriendByUserName,
  GetMyIncomingRequests,
  GetMySentRequests,
  RejectRequest,
  addFriend,
  checkPendingStatusOfOtherProfile,
  getFollowers,
  getFriendorOtherProfile,
} from '../controllers/user_friend_controller.js';
import async_func from '../utils/try_async_util_function.js';

const router = express.Router({ mergeParams: true });

// Add friend request
router.post('/', authenticate_user, async_func(addFriend));

// Accept friend request
router.put('/acc_fr', authenticate_user, async_func(AcceptRequest));

// Remove friend or reject incoming request
router.delete('/rm_fr/:connection_id', authenticate_user, async_func(RejectRequest));

// Cancel outgoing pending request
router.delete('/cancel_req/:connection_id', authenticate_user, async_func(CancelSentRequest));

// Get people I follow
router.get('/get_folong', authenticate_user, async_func(GetFollowing));

// Get people that follow you
router.get('/get_folwr', authenticate_user, async_func(getFollowers));

// Get incoming pending requests
router.get('/get_pr', authenticate_user, async_func(GetMyIncomingRequests));

// Get outgoing sent pending requests
router.get('/get_sent_pr', authenticate_user, async_func(GetMySentRequests));

// Search users
router.get('/get_frnd', authenticate_user, async_func(GetFriendByUserName));

// Get other user's profile
router.get('/get_profile/:pId', authenticate_user, async_func(getFriendorOtherProfile));

router.get(
  '/checkPendingStatusOfOtherProfile/:pId',
  authenticate_user,
  async_func(checkPendingStatusOfOtherProfile)
);

export default router;
