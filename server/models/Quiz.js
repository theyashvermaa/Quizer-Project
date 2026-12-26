const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['mcq', 'numeric'],
        default: 'mcq'
    },
    text: {
        type: String,
        required: true,
        trim: true
    },
    options: {
        type: [String],
        default: [],
        validate: {
            validator: function(arr) {
                if (this.type === 'numeric') return true;
                return Array.isArray(arr) && arr.length >= 2;
            },
            message: "An MCQ Question Must Have At Least 2 Options!"
        }
    },
    correctIndex: {
        type: Number,
        min: 0,
        select: false,
        required: function() {
            return this.type !== 'numeric';
        },
        validate: {
            validator: function(value) {
                if (this.type === 'numeric') return true;
                return Array.isArray(this.options) && Number.isInteger(value) && value < this.options.length;
            },
            message: "Correct Answer Index Must Be Within The Available Options!"
        }
    },
    correctNumber: {
        type: Number,
        select: false,
        default: null,
        required: function() {
            if (this.type !== 'numeric') return false;
            return this.numericMin === null || this.numericMin === undefined ||
                   this.numericMax === null || this.numericMax === undefined;
        }
    },
    numericMin: {
        type: Number,
        select: false,
        default: null
    },
    numericMax: {
        type: Number,
        select: false,
        default: null,
        validate: {
            validator: function(value) {
                if (this.type !== 'numeric') return true;
                const hasMin = this.numericMin !== null && this.numericMin !== undefined;
                const hasMax = value !== null && value !== undefined;
                if (!hasMin && !hasMax) return true;
                if (!hasMin || !hasMax) return false;
                return this.numericMin <= value;
            },
            message: "Numeric Range Must Have Valid Min <= Max!"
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


