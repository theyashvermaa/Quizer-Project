const crypto = require('crypto');
const mongoose = require('mongoose');
const Quiz = require('../models/Quiz');
const Group = require('../models/Group');
const Attempt = require('../models/Attempt');

const generateUniqueAccessCode = async () => {
    let accessCode;
    let existingQuiz;

    while (!accessCode || existingQuiz) {
        accessCode = crypto.randomBytes(4).toString('hex').toUpperCase();
        existingQuiz = await Quiz.exists({ accessCode });
    }
    return accessCode;
};

const createQuiz = async (req, res) => {
    try {
        const { title, description, group, durationMinutes, deadline, showResults, maxTabSwitches, questions } = req.body || {};

        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Quiz Title Is Required!"
            });
        }
        if (!mongoose.Types.ObjectId.isValid(group)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Group ID!"
            });
        }
        if (typeof durationMinutes !== 'number' || durationMinutes < 1) {
            return res.status(400).json({
                success: false,
                message: "Duration Must Be At Least 1 Minute!"
            });
        }

        const existingGroup = await Group.findById(group);

        if (!existingGroup) {
            return res.status(404).json({
                success: false,
                message: "Group is Missing!"
            });
        }

        if (existingGroup.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You Are Not Authorized To Make Quiz In This Group!"
            });
        }

        const deadlineDate = new Date(deadline);
        if (!deadline || Number.isNaN(deadlineDate.getTime()) || deadlineDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Deadline Must Be A Valid Future Date!"
            });
        }

        const accessCode = await generateUniqueAccessCode();

        const quiz = await Quiz.create({
            title: title.trim(),
            description,
            group,
            durationMinutes,
            deadline: deadlineDate,
            showResults,
            maxTabSwitches,
            questions,
            createdBy: req.user._id,
            accessCode
        });

        return res.status(201).json({
            success: true,
            quiz
        });

    } catch (error) {
        console.error("Create Quiz Error:", error);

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

const getQuizzes = async (req, res) => {
    try {
        const id = req.user._id;
        if (req.user.role === 'admin') {
            const quizzes = await Quiz.find({ createdBy: id }).populate('group', 'name inviteCode').sort({ createdAt: -1 });

            return res.status(200).json({
                success: true,
                count: quizzes.length,
                quizzes
            });
        }

        const groups = await Group.find({ members: id });
        const groupIds = groups.map(group => group._id);
        const quizzes = await Quiz.find({
            group: { $in: groupIds },
            isPublished: true
        }).select('-accessCode -questions').populate('group', 'name').populate('createdBy', 'name').sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: quizzes.length,
            quizzes
        });

    } catch (error) {
        console.error("Get Quizzes Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

const getQuizById = async (req, res) => {
    try {
        const id = req.params.id;

        // Validate Quiz ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Quiz ID!"
            });
        }

        // ADMIN: Fetch quiz metadata fast by default; load questions & answer keys only when requested
        if (req.user.role === 'admin') {
            const includeQuestions = req.query.includeQuestions === 'true';

            const quizQuery = Quiz.findById(id)
                .populate('group', 'name inviteCode')
                .populate('createdBy', 'name email');

            if (includeQuestions) {
                quizQuery.select('+questions.correctIndex +questions.correctNumber +questions.numericMin +questions.numericMax');
            } else {
                quizQuery.select('-questions');
            }

            const quiz = await quizQuery;

            if (!quiz) {
                return res.status(404).json({
                    success: false,
                    message: "Quiz Not Found!"
                });
            }

            // Check quiz ownership
            if (quiz.createdBy._id.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "Access Denied!"
                });
            }

            return res.status(200).json({
                success: true,
                quiz
            });
        }

        // STUDENT: Fetch quiz without answer keys or access code
        const quiz = await Quiz.findById(id).select('-accessCode -questions').populate('group', 'name').populate('createdBy', 'name');

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz Not Found!"
            });
        }

        // Students can only access published quizzes
        if (!quiz.isPublished) {
            return res.status(403).json({
                success: false,
                message: "This Quiz Is Not Published!"
            });
        }

        // Check whether student belongs to the quiz's group
        const isMember = await Group.exists({
            _id: quiz.group._id,
            members: req.user._id
        });

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You Are Not A Member Of This Group!"
            });
        }

        return res.status(200).json({
            success: true,
            quiz
        });

    } catch (error) {
        console.error("Get Quiz By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

const updateQuiz = async (req, res) => {
    try {
        const id = req.params.id;
        const {
            title,
            description,
            durationMinutes,
            deadline,
            isPublished,
            showResults,
            maxTabSwitches,
            questions,
            group
        } = req.body || {};

        // Validate Quiz ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Quiz ID!"
            });
        }

        // Find quiz
        const quiz = await Quiz.findById(id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz Not Found!"
            });
        }

        // Check ownership
        if (quiz.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Access Denied!"
            });
        }

        // Validate title
        if (title !== undefined) {
            if (typeof title !== 'string' || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Quiz Title!"
                });
            }

            quiz.title = title.trim();
        }

        // Validate description
        if (description !== undefined) {
            if (typeof description !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Description!"
                });
            }

            quiz.description = description;
        }

        // Validate duration
        if (durationMinutes !== undefined) {
            if (typeof durationMinutes !== 'number' || durationMinutes < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Duration Must Be At Least 1 Minute!"
                });
            }

            quiz.durationMinutes = durationMinutes;
        }

        // Validate deadline
        if (deadline !== undefined) {
            const deadlineDate = new Date(deadline);

            if (!deadline || Number.isNaN(deadlineDate.getTime()) || deadlineDate <= new Date()) {
                return res.status(400).json({
                    success: false,
                    message: "Deadline Must Be A Valid Future Date!"
                });
            }

            quiz.deadline = deadlineDate;
        }

        // Validate showResults
        if (showResults !== undefined) {
            if (typeof showResults !== 'boolean') {
                return res.status(400).json({
                    success: false,
                    message: "showResults Must Be A Boolean!"
                });
            }

            quiz.showResults = showResults;
        }

        // Validate maxTabSwitches
        if (maxTabSwitches !== undefined) {
            if (!Number.isInteger(maxTabSwitches) || maxTabSwitches < 1) {
                return res.status(400).json({
                    success: false,
                    message: "maxTabSwitches Must Not Be Less Than 1!"
                });
            }

            quiz.maxTabSwitches = maxTabSwitches;
        }

        // Validate questions
        if (questions !== undefined) {
            if (!Array.isArray(questions)) {
                return res.status(400).json({
                    success: false,
                    message: "Questions Must Be An Array!"
                });
            }

            quiz.questions = questions;
        }

        // Validate group change
        if (group !== undefined) {
            if (!mongoose.Types.ObjectId.isValid(group)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Group ID!"
                });
            }

            const groupDoc = await Group.findById(group);

            if (!groupDoc) {
                return res.status(404).json({
                    success: false,
                    message: "Group Not Found!"
                });
            }

            if (groupDoc.createdBy.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You Cannot Move Quiz To Another Admin's Group!"
                });
            }

            quiz.group = group;
        }

        // Validate publishing
        if (isPublished !== undefined) {
            if (typeof isPublished !== 'boolean') {
                return res.status(400).json({
                    success: false,
                    message: "isPublished Must Be A Boolean!"
                });
            }

            quiz.isPublished = isPublished;
        }

        if (quiz.isPublished && quiz.questions.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot Publish Quiz Without Questions!"
            });
        }
        // Save updated quiz
        await quiz.save();

        return res.status(200).json({
            success: true,
            message: "Quiz Updated Successfully!",
            quiz
        });

    } catch (error) {
        console.error("Update Quiz Error:", error);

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

const deleteQuiz = async (req, res) => {
    try {
        const id = req.params.id;

        // Validate Quiz ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Quiz ID!"
            });
        }

        // Find quiz
        const quiz = await Quiz.findById(id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz Not Found!"
            });
        }

        // Check ownership
        if (quiz.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Access Denied!"
            });
        }

        // Delete quiz
        await quiz.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Quiz Deleted Successfully!"
        });

    } catch (error) {
        console.error("Delete Quiz Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

const getQuizAnalytics = async(req, res) => {
    try {
        const { id } = req.params;

        if(!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Quiz ID!"
            });
        }

        const quiz = await Quiz.findById(id)
            .select('+questions.correctIndex +questions.correctNumber +questions.numericMin +questions.numericMax')
            .populate('group', 'name members');

        if(!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz Not Found!"
            });
        }

        if(quiz.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Access Denied!"
            });
        }

        const quizObjectId = new mongoose.Types.ObjectId(id);

        // MongoDB Aggregation Pipeline with $facet (single DB round-trip)
        const [aggResult] = await Attempt.aggregate([
            { $match: { quiz: quizObjectId } },
            {
                $facet: {
                    statusCounts: [
                        {
                            $group: {
                                _id: '$status',
                                count: { $sum: 1 }
                            }
                        }
                    ],
                    scoreStats: [
                        // Disqualified attempts are excluded from averages & bounds
                        { $match: { status: 'submitted' } },
                        {
                            $group: {
                                _id: null,
                                averageScore: { $avg: '$score' },
                                highestScore: { $max: '$score' },
                                lowestScore: { $min: '$score' }
                            }
                        }
                    ],
                    submittedAnswers: [
                        { $match: { status: 'submitted' } },
                        { $unwind: '$answers' },
                        {
                            $group: {
                                _id: '$answers.questionId',
                                entries: {
                                    $push: {
                                        selectedIndex: '$answers.selectedIndex',
                                        numericAnswer: '$answers.numericAnswer'
                                    }
                                }
                            }
                        }
                    ]
                }
            }
        ]);

        const statusMap = {
            submitted: 0,
            in_progress: 0,
            disqualified: 0
        };
        (aggResult?.statusCounts || []).forEach(item => {
            if(statusMap[item._id] !== undefined) {
                statusMap[item._id] = item.count;
            }
        });

        const totalGroupMembers = quiz.group?.members?.length || 0;
        const totalStarted =
            statusMap.submitted + statusMap.in_progress + statusMap.disqualified;
        const notStarted = Math.max(0, totalGroupMembers - totalStarted);

        const participationRate =
            totalGroupMembers > 0
                ? Math.round((totalStarted / totalGroupMembers) * 100)
                : 0;
        const completionRate =
            totalGroupMembers > 0
                ? Math.round((statusMap.submitted / totalGroupMembers) * 100)
                : 0;

        const scoreDoc = aggResult?.scoreStats?.[0] || null;
        const averageScore =
            scoreDoc && scoreDoc.averageScore !== null
                ? Number(scoreDoc.averageScore.toFixed(2))
                : null;
        const highestScore = scoreDoc ? scoreDoc.highestScore : null;
        const lowestScore = scoreDoc ? scoreDoc.lowestScore : null;

        // Build per-question lookup from aggregated submitted answers
        const answerEntriesMap = new Map();
        (aggResult?.submittedAnswers || []).forEach(doc => {
            answerEntriesMap.set(doc._id.toString(), doc.entries || []);
        });

        let totalMarks = 0;
        const questionStats = quiz.questions.map((question, index) => {
            totalMarks += question.marks;
            const entries = answerEntriesMap.get(question._id.toString()) || [];

            let answeredCount = 0;
            let correctCount = 0;

            entries.forEach(entry => {
                if(question.type === 'numeric') {
                    const value = entry.numericAnswer;
                    if(value === null || value === undefined) return;
                    answeredCount += 1;

                    const hasRange =
                        question.numericMin !== null &&
                        question.numericMin !== undefined &&
                        question.numericMax !== null &&
                        question.numericMax !== undefined;

                    if(hasRange) {
                        if(value >= question.numericMin - 1e-9 && value <= question.numericMax + 1e-9) {
                            correctCount += 1;
                        }
                    } else if(
                        question.correctNumber !== null &&
                        question.correctNumber !== undefined &&
                        Math.abs(value - question.correctNumber) <= 1e-9
                    ) {
                        correctCount += 1;
                    }
                } else {
                    const idx = entry.selectedIndex;
                    if(idx === null || idx === undefined) return;
                    answeredCount += 1;

                    if(idx === question.correctIndex) {
                        correctCount += 1;
                    }
                }
            });

            const unansweredCount = Math.max(0, statusMap.submitted - answeredCount);
            const accuracyPercent =
                statusMap.submitted > 0
                    ? Math.round((correctCount / statusMap.submitted) * 100)
                    : 0;

            return {
                questionId: question._id,
                questionNumber: index + 1,
                type: question.type || 'mcq',
                text: question.text,
                marks: question.marks,
                answeredCount,
                unansweredCount,
                correctCount,
                accuracyPercent
            };
        });

        return res.status(200).json({
            success: true,
            analytics: {
                groupName: quiz.group?.name || 'Group',
                totalGroupMembers,
                submitted: statusMap.submitted,
                inProgress: statusMap.in_progress,
                disqualified: statusMap.disqualified,
                notStarted,
                participationRate,
                completionRate,
                totalMarks,
                averageScore,
                highestScore,
                lowestScore,
                questionStats
            }
        });

    } catch(error) {
        console.error("Get Quiz Analytics Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

const verifyQuizAccessCode = async(req, res) => {
    try {
        const { id } = req.params;
        const { accessCode } = req.body || {};

        if(!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Quiz ID!"
            });
        }

        if(typeof accessCode !== 'string' || !accessCode.trim()) {
            return res.status(400).json({
                success: false,
                message: "Access Code Is Required!"
            });
        }

        const quiz = await Quiz.findById(id).select('-questions');

        if(!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz Not Found!"
            });
        }

        if(!quiz.isPublished) {
            return res.status(403).json({
                success: false,
                message: "This Quiz Is Not Published!"
            });
        }

        const isMember = await Group.exists({
            _id: quiz.group,
            members: req.user._id
        });

        if(!isMember) {
            return res.status(403).json({
                success: false,
                message: "You Are Not A Member Of This Group!"
            });
        }

        if(new Date() > quiz.deadline) {
            return res.status(403).json({
                success: false,
                message: "Quiz Deadline Has Passed!"
            });
        }

        if(quiz.accessCode !== accessCode.trim().toUpperCase()) {
            return res.status(403).json({
                success: false,
                message: "Invalid Quiz Access Code!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Access Code Verified!",
            quiz: {
                _id: quiz._id,
                title: quiz.title,
                description: quiz.description,
                durationMinutes: quiz.durationMinutes,
                maxTabSwitches: quiz.maxTabSwitches,
                deadline: quiz.deadline
            }
        });

    } catch(error) {
        console.error("Verify Quiz Access Code Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

module.exports = { createQuiz, getQuizzes, getQuizById, updateQuiz, deleteQuiz, getQuizAnalytics, verifyQuizAccessCode }; 