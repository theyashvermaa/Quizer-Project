const crypto = require('crypto');
const mongoose = require('mongoose');
const Quiz = require('../models/Quiz');
const Group = require('../models/Group');

const generateUniqueAccessCode = async() => {
    let accessCode;
    let existingQuiz;

    while(!accessCode || existingQuiz){
        accessCode = crypto.randomBytes(4).toString('hex').toUpperCase();
        existingQuiz = await Quiz.exists({accessCode});
    }
    return accessCode;
};

const createQuiz = async(req, res) => {
    try{
        const {title, description, group, durationMinutes, deadline, showResults, maxTabSwitches, questions} = req.body || {};

        if(typeof title !== 'string' || !title.trim()){
            return res.status(400).json({
                success: false,
                message: "Quiz Title Is Required!"
            });
        }
        if(!mongoose.Types.ObjectId.isValid(group)){
            return res.status(400).json({
                success: false,
                message: "Invalid Group ID!"
            });
        }
        if(typeof durationMinutes !== 'number' || durationMinutes < 1){
            return res.status(400).json({
                success: false,
                message: "Duration Must Be At Least 1 Minute!"
            });
        }

        const existingGroup = await Group.findById(group);

        if(!existingGroup){
            return res.status(404).json({
                success: false,
                message: "Group is Missing!"
            });
        }

        if(existingGroup.createdBy.toString() !== req.user._id.toString()){
            return res.status(403).json({
                success: false,
                message: "You Are Not Authorized To Make Quiz In This Group!"
            });
        }

        const deadlineDate = new Date(deadline);
        if(!deadline || Number.isNaN(deadlineDate.getTime()) || deadlineDate <= new Date()){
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

    }catch(error){
        console.error("Create Quiz Error:", error);

        if(error.name === 'ValidationError'){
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

const getQuizzes = async(req, res) =>{
    try{
        const id = req.user._id;
        if(req.user.role === 'admin'){
            const quizzes = await Quiz.find({createdBy: id}).populate('group', 'name inviteCode').sort({createdAt: -1});

            return res.status(200).json({
                success: true,
                count: quizzes.length,
                quizzes
            });
        }
        
        const groups = await Group.find({members: id});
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

    }catch(error){
        console.error("Get Quizzes Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

const getQuizById = async(req, res) => {
    try {
        const id = req.params.id;

        // Validate Quiz ID
        if(!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Quiz ID!"
            });
        }

        // ADMIN: Fetch quiz metadata fast by default; load questions & answer keys only when requested
        if(req.user.role === 'admin') {
            const includeQuestions = req.query.includeQuestions === 'true';

            const quizQuery = Quiz.findById(id)
                .populate('group', 'name inviteCode')
                .populate('createdBy', 'name email');

            if(includeQuestions) {
                quizQuery.select('+questions.correctIndex +questions.correctNumber +questions.numericMin +questions.numericMax');
            } else {
                quizQuery.select('-questions');
            }

            const quiz = await quizQuery;

            if(!quiz) {
                return res.status(404).json({
                    success: false,
                    message: "Quiz Not Found!"
                });
            }

            // Check quiz ownership
            if(quiz.createdBy._id.toString() !== req.user._id.toString()) {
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

        if(!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz Not Found!"
            });
        }

        // Students can only access published quizzes
        if(!quiz.isPublished) {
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

        if(!isMember) {
            return res.status(403).json({
                success: false,
                message: "You Are Not A Member Of This Group!"
            });
        }

        return res.status(200).json({
            success: true,
            quiz
        });

    } catch(error) {
        console.error("Get Quiz By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

const updateQuiz = async(req, res) => {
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
        if(!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Quiz ID!"
            });
        }

        // Find quiz
        const quiz = await Quiz.findById(id);

        if(!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz Not Found!"
            });
        }

        // Check ownership
        if(quiz.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Access Denied!"
            });
        }

        // Validate title
        if(title !== undefined) {
            if(typeof title !== 'string' || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Quiz Title!"
                });
            }

            quiz.title = title.trim();
        }

        // Validate description
        if(description !== undefined) {
            if(typeof description !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Description!"
                });
            }

            quiz.description = description;
        }

        // Validate duration
        if(durationMinutes !== undefined) {
            if(typeof durationMinutes !== 'number' || durationMinutes < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Duration Must Be At Least 1 Minute!"
                });
            }

            quiz.durationMinutes = durationMinutes;
        }

        // Validate deadline
        if(deadline !== undefined) {
            const deadlineDate = new Date(deadline);

            if(!deadline || Number.isNaN(deadlineDate.getTime()) || deadlineDate <= new Date()) {
                return res.status(400).json({
                    success: false,
                    message: "Deadline Must Be A Valid Future Date!"
                });
            }

            quiz.deadline = deadlineDate;
        }

        // Validate showResults
        if(showResults !== undefined) {
            if(typeof showResults !== 'boolean') {
                return res.status(400).json({
                    success: false,
                    message: "showResults Must Be A Boolean!"
                });
            }

            quiz.showResults = showResults;
        }

        // Validate maxTabSwitches
        if(maxTabSwitches !== undefined) {
            if(!Number.isInteger(maxTabSwitches) || maxTabSwitches < 1) {
                return res.status(400).json({
                    success: false,
                    message: "maxTabSwitches Must Not Be Less Than 1!"
                });
            }

            quiz.maxTabSwitches = maxTabSwitches;
        }

        // Validate questions
        if(questions !== undefined) {
            if(!Array.isArray(questions)) {
                return res.status(400).json({
                    success: false,
                    message: "Questions Must Be An Array!"
                });
            }

            quiz.questions = questions;
        }

        // Validate group change
        if(group !== undefined) {
            if(!mongoose.Types.ObjectId.isValid(group)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Group ID!"
                });
            }

            const groupDoc = await Group.findById(group);

            if(!groupDoc) {
                return res.status(404).json({
                    success: false,
                    message: "Group Not Found!"
                });
            }

            if(groupDoc.createdBy.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You Cannot Move Quiz To Another Admin's Group!"
                });
            }

            quiz.group = group;
        }

        // Validate publishing
        if(isPublished !== undefined) {
            if(typeof isPublished !== 'boolean') {
                return res.status(400).json({
                    success: false,
                    message: "isPublished Must Be A Boolean!"
                });
            }

            quiz.isPublished = isPublished;
        }

         if(quiz.isPublished && quiz.questions.length === 0) {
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

    } catch(error) {
        console.error("Update Quiz Error:", error);

        if(error.name === 'ValidationError') {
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

const deleteQuiz = async(req, res) => {
    try {
        const id = req.params.id;

        // Validate Quiz ID
        if(!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Quiz ID!"
            });
        }

        // Find quiz
        const quiz = await Quiz.findById(id);

        if(!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz Not Found!"
            });
        }

        // Check ownership
        if(quiz.createdBy.toString() !== req.user._id.toString()) {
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

    } catch(error) {
        console.error("Delete Quiz Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

module.exports = { createQuiz, getQuizzes, getQuizById, updateQuiz, deleteQuiz }; 