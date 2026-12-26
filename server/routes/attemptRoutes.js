const express = require('express');
const { startAttempt, saveAnswer, submitAttempt, getMyAttempts, getAttemptById, getAttemptsByQuiz, recordTabSwitch } = require('../controllers/attemptController');
const {protect, authorize} = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);

router.post('/start', authorize('student'), startAttempt);
router.get('/my', authorize('student'), getMyAttempts);
router.get('/quiz/:quizId', authorize('admin'), getAttemptsByQuiz);
router.get('/:attemptId', getAttemptById);
router.patch('/:attemptId/answer', authorize('student'), saveAnswer);
router.post('/:attemptId/submit', authorize('student'), submitAttempt);
router.post('/:attemptId/tab-switch', authorize('student'), recordTabSwitch);

module.exports = router;