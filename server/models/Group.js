const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema(
    {
        name: {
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
            required: true
        },
        inviteCode: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },
        members: {
            type: [{
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            }],
            default: []
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Group', groupSchema);