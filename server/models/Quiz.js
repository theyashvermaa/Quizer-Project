const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
    text: {
        type: String,
        required: true,
        trim: true
    },
    options: {
        type: [String],
        required: true,
        validate: {
            validator: arr=>Array.isArray(arr) && arr.length >= 2,
            message: " A Question Must Have At Least 2 Options!"
        }
    },
    correctIndex: {
        type: Number,
        required: true,
        min: 0, 
        select: false,
        validate:{
            validator: function(value) {
                return Array.isArray(this.options) && value < this.options.length;
            },
            message: "Correct Answer Index Must Be Within The Available Options!"
        }
    },
    marks: {
        type: Number,
        default: 1,
        min: 1
    }    
});

const quizSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true,
        default: ''
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    group: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
        required: true
    },
    accessCode: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    durationMinutes: {
        type: Number,
        required: true,
        min: 1
    },
    deadline: {
        type: Date,
        required: true
    },
    isPublished: {
        type: Boolean,
        default: false
    },
    showResults: {
        type: Boolean,
        default: false
    },
    maxTabSwitches: {
        type: Number,
        default: 3,
        min: 1
    },
    questions: {
        type: [questionSchema],
        default: []
    }
},
{ 
    timestamps: true 
}
);

module.exports = mongoose.model('Quiz', quizSchema);


