const express = require('express');
const {createGroup, getMyGroups, getGroupById, joinGroup, removeMember } = require("../controllers/groupController");
const {protect, authorize} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post('/', authorize('admin'), createGroup);
router.get('/', getMyGroups);
router.post('/join', authorize('student'), joinGroup);
router.get('/:id', getGroupById);
router.delete('/:id/members/:memberId', authorize('admin'), removeMember);

module.exports = router;