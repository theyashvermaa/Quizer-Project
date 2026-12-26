const express = require('express');
const { createQuiz, getQuizzes, getQuizById, updateQuiz, deleteQuiz, getQuizAnalytics, verifyQuizAccessCode } = require("../controllers/quizController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post('/', authorize('admin'), createQuiz);
router.get('/', getQuizzes);
router.get('/:id/analytics', authorize('admin'), getQuizAnalytics);
router.post('/:id/verify-code', authorize('student'), verifyQuizAccessCode);
router.get('/:id', getQuizById);
router.patch('/:id', authorize('admin'), updateQuiz);
router.delete('/:id', authorize('admin'), deleteQuiz);

module.exports = router;