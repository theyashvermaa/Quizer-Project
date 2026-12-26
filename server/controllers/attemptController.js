const {getIO} = require('../config/socket');
const mongoose = require('mongoose');
const Attempt = require('../models/Attempt');
const Quiz = require('../models/Quiz');
const Group = require('../models/Group');

const startAttempt = async(req, res) => {
    try{
        const {quizId, accessCode} = req.body || {};

        if(!mongoose.Types.ObjectId.isValid(quizId)){
            return res.status(400).json({
                success: false,
                message: "Invalid Quiz ID!"
            });
        }

        if(typeof accessCode !== 'string' || !accessCode.trim()){
            return res.status(400).json({
                success: false,
                message: "Access Code Is Required!"
            });
        }

        const normalizedAccessCode = accessCode.trim().toUpperCase();
        const quiz = await Quiz.findById(quizId);

        if(!quiz){
            return res.status(404).json({
                success: false,
                message: "Quiz Not Found!"
            });
        }
        if(!quiz.isPublished){
            return res.status(403).json({
                success: false,
                message: "This Quiz Is Not Published!"
            });
        }
        
        const isMember = await Group.exists({
            _id: quiz.group,
            members: req.user._id
        });
        if(!isMember){
            return res.status(403).json({
                success: false,
                message: "You Are Not A Member Of This Group!"
            });
        }

        const now = new Date();
        if(now > quiz.deadline){
            return res.status(403).json({
                success: false,
                message: "Quiz Deadline Has Passed!"
            });
        }

        if(quiz.accessCode !== normalizedAccessCode){
            return res.status(403).json({
                success: false,
                message: "Invalid Quiz Access Code!"
            });
        }

        const existingAttempt = await Attempt.findOne({
            quiz: quizId,
            student: req.user._id
        });

        if(existingAttempt){
            if (existingAttempt.status !== 'in_progress') {
                return res.status(409).json({
                    success: false,
                    message: "You Have Already Attempted This Quiz!"
                });
            }

            if(now > existingAttempt.expiresAt){
                return res.status(403).json({
                    success: false,
                    message: "Time Is Up! Please Submit Your Attempt."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Resuming Your Existing Attempt!",
                attempt: existingAttempt,
                quiz: {
                    _id: quiz._id,
                    title: quiz.title,
                    description: quiz.description,
                    durationMinutes: quiz.durationMinutes,
                    maxTabSwitches: quiz.maxTabSwitches,
                    questions: quiz.questions
                }
            });
        }

        const startedAt = now;

        const durationEnd = new Date(
            startedAt.getTime() + quiz.durationMinutes * 60 * 1000
        );

        const expiresAt = durationEnd < quiz.deadline ? durationEnd : quiz.deadline;

        const totalMarks = quiz.questions.reduce(
            (total, question) => total + question.marks, 0
        );

        const attempt = await Attempt.create({
            quiz: quizId,
            student: req.user._id,
            startedAt,
            expiresAt,
            totalMarks,
            answers: [],
            status: 'in_progress'
        });

        return res.status(201).json({
            success: true,
            message: "Quiz Attempt Started Successfully!",
            attempt,
            quiz: {
                _id: quiz._id,
                title: quiz.title,
                description: quiz.description,
                durationMinutes: quiz.durationMinutes,
                maxTabSwitches: quiz.maxTabSwitches,
                questions: quiz.questions
            }
        });


    }catch(error){
        console.error("Start Attempt Error:", error);

        // Duplicate attempt protection
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You Have Already Started This Quiz!"
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

const saveAnswer = async(req, res) => {
    try{
        const attemptId = req.params.attemptId;
        const {questionId, selectedIndex, numericAnswer} = req.body || {};

        if(!mongoose.Types.ObjectId.isValid(attemptId) ||
            !mongoose.Types.ObjectId.isValid(questionId)){
            return res.status(400).json({
                success: false,
                message: "Invalid Attempt ID or Question ID!"
            });
        }

        const attempt = await Attempt.findById(attemptId);
        if(!attempt){
            return res.status(404).json({
                success: false,
                message: "Attempt Not Found!"
            });
        }

         if (attempt.student.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Access Denied!"
            });
        }

        if (attempt.status !== 'in_progress') {
            return res.status(400).json({
                success: false,
                message: "Attempt Is Not In Progress!"
            });
        }

        if (new Date() > attempt.expiresAt) {
            return res.status(403).json({
                success: false,
                message: "Time Is Up!"
            });
        }

        const quiz = await Quiz.findById(attempt.quiz);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz Not Found!"
            });
        }

        const question = quiz.questions.id(questionId);

        if (!question) {
            return res.status(400).json({
                success: false,
                message: "Question Does Not Belong To This Quiz!"
            });
        }

        const isNumeric = question.type === 'numeric';

        if (isNumeric) {
            if (
                numericAnswer !== null &&
                numericAnswer !== undefined &&
                (typeof numericAnswer !== 'number' || !Number.isFinite(numericAnswer))
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Numeric Answer Must Be A Valid Number!"
                });
            }
        } else {
            if (selectedIndex !== null && (!Number.isInteger(selectedIndex) || 
                selectedIndex < 0 || selectedIndex >= question.options.length)){
                return res.status(400).json({
                    success: false,
                    message: "Invalid Selected Option!"
                });
            }
        }

         // Update Existing Answer or Push New Answer
        const existingAnswer = attempt.answers.find(
            answer => answer.questionId.toString() === questionId
        );

        if (existingAnswer) {
            if (isNumeric) {
                existingAnswer.numericAnswer = numericAnswer === undefined ? null : numericAnswer;
                existingAnswer.selectedIndex = null;
            } else {
                existingAnswer.selectedIndex = selectedIndex;
                existingAnswer.numericAnswer = null;
            }
        } else {
            attempt.answers.push(
                isNumeric
                    ? {
                        questionId,
                        numericAnswer: numericAnswer === undefined ? null : numericAnswer,
                        selectedIndex: null
                    }
                    : {
                        questionId,
                        selectedIndex,
                        numericAnswer: null
                    }
            );
        }

        await attempt.save();

        return res.status(200).json({
            success: true,
            message: "Answer Saved Successfully!",
            answers: attempt.answers
        });

    } catch (error) {
        console.error("Save Answer Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};


const calculateAttemptScore = (quiz, answers = []) => {
    const answerMap = new Map();

    answers.forEach(answer => {
        answerMap.set(
            answer.questionId.toString(),
            answer
        );
    });

    let score = 0;
    let totalMarks = 0;

    quiz.questions.forEach(question => {
        totalMarks += question.marks;

        const studentAnswer = answerMap.get(
            question._id.toString()
        );

        if (!studentAnswer) return;

        if (question.type === 'numeric') {
            const value = studentAnswer.numericAnswer;
            if (value === undefined || value === null) return;

            const hasRange =
                question.numericMin !== undefined &&
                question.numericMin !== null &&
                question.numericMax !== undefined &&
                question.numericMax !== null;

            if (hasRange) {
                if (
                    value >= question.numericMin - 1e-9 &&
                    value <= question.numericMax + 1e-9
                ) {
                    score += question.marks;
                }
            } else if (
                question.correctNumber !== undefined &&
                question.correctNumber !== null &&
                Math.abs(value - question.correctNumber) <= 1e-9
            ) {
                score += question.marks;
            }
        } else {
            const selectedIndex = studentAnswer.selectedIndex;
            if (
                selectedIndex !== undefined &&
                selectedIndex !== null &&
                selectedIndex === question.correctIndex
            ) {
                score += question.marks;
            }
        }
    });

    return { score, totalMarks };
};

// 3. SUBMIT ATTEMPT (STUDENT)
const submitAttempt = async (req, res) => {
    try {
        const { attemptId } = req.params;

        // Validate Attempt ID
        if (!mongoose.Types.ObjectId.isValid(attemptId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Attempt ID!"
            });
        }

        // Fetch Attempt
        const attempt = await Attempt.findById(attemptId);

        if (!attempt) {
            return res.status(404).json({
                success: false,
                message: "Attempt Not Found!"
            });
        }

        // Verify Ownership
        if (attempt.student.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Access Denied!"
            });
        }

        if (attempt.status !== 'in_progress') {
            return res.status(400).json({
                success: false,
                message: "Attempt Has Already Been Submitted!"
            });
        }

        // Fetch Quiz with Correct Answers
        const quiz = await Quiz.findById(attempt.quiz).select('+questions.correctIndex +questions.correctNumber +questions.numericMin +questions.numericMax');

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz Not Found!"
            });
        }

        // Calculate Score using shared grading helper
        const { score, totalMarks } = calculateAttemptScore(quiz, attempt.answers);

        // Update Attempt
        attempt.score = score;
        attempt.totalMarks = totalMarks;
        attempt.status = 'submitted';
        attempt.submittedAt = new Date();

        await attempt.save();

        emitToAdmin(quiz.createdBy, 'quiz:submitted', {
            attemptId: attempt._id,
            quizId: quiz._id,
            quizTitle: quiz.title,
            studentName: req.user.name,
            studentEmail: req.user.email,
            score,
            totalMarks,
            timestamp: attempt.submittedAt
        });

        const response = {
            success: true,
            message: "Quiz Submitted Successfully!"
        };

        if (quiz.showResults === true) {
            response.score = score;
            response.totalMarks = totalMarks;
        }

        return res.status(200).json(response);

    } catch (error) {
        console.error("Submit Attempt Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};


// 4. GET MY ATTEMPTS (STUDENT)
const getMyAttempts = async (req, res) => {
    try {
        const attempts = await Attempt.find({
            student: req.user._id
        }).populate('quiz', 'title deadline durationMinutes showResults').sort({ createdAt: -1 }).lean();

        const safeAttempts = attempts.map(attempt => {
            if (attempt.quiz && attempt.quiz.showResults === false) {
                delete attempt.score;
                delete attempt.totalMarks;
            }

            return attempt;
        });

        return res.status(200).json({
            success: true,
            count: safeAttempts.length,
            attempts: safeAttempts
        });

    } catch (error) {
        console.error("Get My Attempts Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};


// 5. GET ATTEMPT BY ID (STUDENT / ADMIN OWNER)
const getAttemptById = async (req, res) => {
    try {
        const { attemptId } = req.params;

        // Validate Attempt ID
        if (!mongoose.Types.ObjectId.isValid(attemptId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Attempt ID!"
            });
        }

        // Fetch Attempt
        const attempt = await Attempt.findById(attemptId).populate('quiz', 'title createdBy showResults durationMinutes deadline').populate('student', 'name email').lean();

        if (!attempt) {
            return res.status(404).json({
                success: false,
                message: "Attempt Not Found!"
            });
        }

        if (!attempt.quiz || !attempt.student) {
            return res.status(404).json({
                success: false,
                message: "Related Quiz or Student Not Found!"
            });
        }

        const isStudentOwner = attempt.student._id.toString() === req.user._id.toString();

        const isQuizAdmin = attempt.quiz.createdBy.toString() === req.user._id.toString();

        if (!isStudentOwner && !isQuizAdmin) {
            return res.status(403).json({
                success: false,
                message: "Access Denied!"
            });
        }

        // Hide Results from Student When Disabled
        if (isStudentOwner && attempt.quiz.showResults === false){
            delete attempt.score;
            delete attempt.totalMarks;
        }

        return res.status(200).json({
            success: true,
            attempt
        });

    } catch (error) {
        console.error("Get Attempt By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};


// 6. GET ATTEMPTS BY QUIZ (ADMIN OWNER)
const getAttemptsByQuiz = async (req, res) => {
    try {
        const { quizId } = req.params;

        // Validate Quiz ID
        if (!mongoose.Types.ObjectId.isValid(quizId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Quiz ID!"
            });
        }

        // Fetch Quiz
        const quiz = await Quiz.findById(quizId);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz Not Found!"
            });
        }

        // Verify Admin Ownership
        if (quiz.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Access Denied!"
            });
        }

        // Fetch Attempts
        const attempts = await Attempt.find({
            quiz: quizId
        }).populate('student', 'name email').sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: attempts.length,
            attempts
        });

    } catch (error) {
        console.error("Get Attempts By Quiz Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

const emitToAdmin = (adminId, event, payload) => {
    try{
        getIO().to(`admin:${adminId}`).emit(event, payload);
    }catch(error){
        console.error("Emit To Admin Error:", error);
    }
};

const recordTabSwitch = async(req, res) => {
    try{
        const { attemptId } = req.params;
        const { reason, awaySeconds } = req.body || {};
        const isAwayTimeout = reason === 'away_timeout';

        if(!mongoose.Types.ObjectId.isValid(attemptId)){
            return res.status(400).json({
                success: false,
                message: "Invalid Attempt ID!"
            });
        }

        const attempt = await Attempt.findById(attemptId);
        if(!attempt){
            return res.status(404).json({
                success: false,
                message: "Attempt Not Found!"
            });
        }

        if(attempt.student.toString() !== req.user._id.toString()){
            return res.status(403).json({
                success: false,
                message: "Access Denied!"
            });
        }

        const quiz = await Quiz.findById(attempt.quiz).select(
            '+questions.correctIndex +questions.correctNumber +questions.numericMin +questions.numericMax'
        );
        if(!quiz){
            return res.status(404).json({
                success: false,
                message: "Quiz Not Found!"
            });
        }

        if(attempt.status !== 'in_progress'){
            return res.status(200).json({
                success: true,
                tabSwitchCount: attempt.tabSwitchCount,
                maxTabSwitches: quiz.maxTabSwitches,
                status: attempt.status,
                disqualified: attempt.status === 'disqualified'
            });
        }

        // Only increment count on an actual tab switch (not a follow-up 30s away timeout)
        if(!isAwayTimeout){
            attempt.tabSwitchCount += 1;
        }

        const disqualified = isAwayTimeout || attempt.tabSwitchCount >= quiz.maxTabSwitches;

        if(disqualified){
            const { score, totalMarks } = calculateAttemptScore(quiz, attempt.answers);
            attempt.score = score;
            attempt.totalMarks = totalMarks;
            attempt.status = 'disqualified';
            attempt.submittedAt = new Date();
        }

        await attempt.save();

        emitToAdmin(
            quiz.createdBy,
            disqualified ? 'quiz:disqualified' : 'quiz:tab_switch',
            {
                attemptId: attempt._id,
                quizId: quiz._id,
                quizTitle: quiz.title,
                studentName: req.user.name,
                studentEmail: req.user.email,
                tabSwitchCount: attempt.tabSwitchCount,
                maxTabSwitches: quiz.maxTabSwitches,
                ...(disqualified
                    ? {
                        score: attempt.score,
                        totalMarks: attempt.totalMarks,
                        reason: isAwayTimeout ? 'away_timeout' : 'tab_switch_limit',
                        awaySeconds: isAwayTimeout ? awaySeconds : undefined
                    }
                    : {}),
                timestamp: new Date()
            }
        );

        return res.status(200).json({
            success: true,
            tabSwitchCount: attempt.tabSwitchCount,
            maxTabSwitches: quiz.maxTabSwitches,
            status: attempt.status,
            disqualified,
            reason: isAwayTimeout ? 'away_timeout' : 'tab_switch_limit'
        });

    }catch(error){
        console.error("Record Tab Switch Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

module.exports = { startAttempt, saveAnswer, submitAttempt, getMyAttempts, getAttemptById, getAttemptsByQuiz, recordTabSwitch };