const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
    questionId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    selectedIndex: {
        type: Number, 
        min: 0,
        default: null
    },
    numericAnswer: {
        type: Number,
        default: null
    }
}, { _id: false });

const attemptSchema = new mongoose.Schema({
    quiz: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
        required: true
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    answers: {
        type: [answerSchema],
        default: []
    },
    status: {    
        type: String,
        enum: ['in_progress', 'submitted', 'disqualified'],
        default: 'in_progress'    
    },
    score: {
        type: Number,
        default: 0,
        min: 0
    },
    totalMarks: {
        type: Number,
        default: 0,
        min: 0
    },
    tabSwitchCount: {
        type: Number,
        default: 0,
        min: 0
    },
    startedAt: {
        type: Date,
        required: true,
        default: Date.now
    },
    expiresAt: {
        type: Date,
        required: true
    },
    submittedAt: {
        type: Date,
        default: null
    }
},
{
    timestamps: true
});

attemptSchema.index({
    quiz: 1, 
    student: 1
},
{
    unique: true
});

module.exports = mongoose.model('Attempt', attemptSchema);