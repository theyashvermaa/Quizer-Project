const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// SCHEMA OF USER WHICH WILL HELP TO MAKE MODEL
const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            trim: true,
            unique: true,
            lowercase: true
        },
        password: {
            type: String,
            required: true,
            minlength: 6,
            select: false
        },
        role: {
            type: String,
            enum: ['admin', 'student'],
            default: 'student'
        }
    },
    {
        timestamps: true
    }
);

// MIDDLEWARE TO HASH THE NEW PASSWORD (WHEN NEW/OLD USER SIGNUP/LOGIN), 
// AND IF PASSWORD IS NOT MODIFIED i.e. OLD PASSWORD --> DO NOT HASH IT AGAIN, JUST RETURN
userSchema.pre('save', async function(){
    if(!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 10);
})

// WHEN LOGIN, 
// COMPARING THE ENTERED PASSWORD BY USER WITH PREVIOUSLY STORED HASHED PASSWORD BY THAT SAME USER
userSchema.methods.matchPassword = async function (enteredPassword){
    return await bcrypt.compare(enteredPassword, this.password);
}

// EXPORT MODEL FOR OTHER'S USE
module.exports = mongoose.model('User', userSchema);