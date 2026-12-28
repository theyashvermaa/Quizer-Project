const jwt = require('jsonwebtoken');
const User = require("../models/User");
const { validateStrongPassword } = require("../utils/passwordValidator");

// GENERATING UNIQUE TOKEN FOR LOGGED IN USER
const generateToken = (id) =>{
    return jwt.sign(
        {id}, 
        process.env.JWT_SECRET, 
        {expiresIn: '7d'}
    );
};


// REGISTER USER CONTROLLER TO HANDLE REGISTRATION LOGIC
const register = async(req, res) => {
    try {
        // DESTRUCTURE/EXTRACT THE USER'S PROPERTIES
        const {name, email, password, role} = req.body || {};

        // IF ANY PROPERTY IS MISSING, SEND ERROR MESSAGE
        if(typeof name !== 'string' || !name.trim() ||
           typeof email !== 'string' || !email.trim() ||
           typeof password !== 'string' || !password){
        return res.status(400).json({
            success: false,
            message: "Name, Email, Password are Required!!"
        });
        }

        const passwordCheck = validateStrongPassword(password);
        if(!passwordCheck.valid){
            return res.status(400).json({
                success: false,
                message: passwordCheck.message
            });
        }

        // MAKING THE ENTERED EMAIL - LOWER CASE - TO AVOID CASE SENSTIVITY
        const normalizedEmail = email.trim().toLowerCase();

        // SEARCHING IF REGISTERED EMAIL ALREADY EXISTS IN DB
        const existingUser = await User.findOne({ email: normalizedEmail} );

        // IF ALREADY EXISTS, SEND ERROR MESSAGE
        if(existingUser){
            return res.status(409).json({
                success: false,
                message: "Email Already Registered, Try Logging In."
            });
        }

        const allowedRoles = ['student', 'admin'];
        const selectedRole = role === undefined ? 'student' : role;
        if(!allowedRoles.includes(selectedRole)){
            return res.status(400).json({
                success: false,
                message: "Role must be either 'student' or 'admin'."
            });
        }

        // CREATING USER ACCOUNT IN DB
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password,
            role: selectedRole
        });

        // MONGODB (using Mongoose) WILL GENERATE UNIQUE ID FOR EACH USER IN DB,
        // AND PASSING THAT ID IN generateToken() FUNCTION 
        // TO GENERATE FINAL JWT CONTAINING USER-ID TOO...
        const token = generateToken(user._id);

        // SEND SUCCESS RESPONSE TO TEH FRONTEND AFTER SUCCESFULLY REGISTERING USER
        return res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch(error){
        console.error('Registration Error:', error);

        if(error.name === 'ValidationError'){
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if(error.code === 11000){
            return res.status(409).json({
                success: false,
                message: 'Email Already Registered!'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
};

// LOGIN USER CONTROLLER TO HANDLE LOGGING IN LOGIC
const login = async(req, res) =>{
    try{
        const {email, password} = req.body;

        if(typeof email !== 'string' || !email.trim() ||
           typeof password !== 'string' || !password){
            return res.status(400).json({
                success: false,
                message: "Email and Password are Required!!"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({email: normalizedEmail}).select('+password');

        if(!user){
            return res.status(401).json({
                success: false,
                message: "Invalid Email or Password!"
            });
        }

        const isPasswordCorrect = await user.matchPassword(password);

        if(!isPasswordCorrect){
            return res.status(401).json({
                success: false,
                message: "Invalid Email or Password!"
            });
        }

        const token = generateToken(user._id);

        return res.status(200).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });


    } catch(error){
        console.error("Login Error", error);

        return res.status(500).json({
            success: false,
            message: 'Internal Server Error!'
        });
    }
};

// GETME CONTROLLER: IT WILL ENSURE THAT EVEN AFTER REFRESHING, 
// THE FRONTEND RETRIEVES THE ALREADY RECIEVED JWT WITHOUT ASKING THE USER TO LOGIN AGAIN
const getMe = async(req, res) => {
    try{
        return res.status(200).json({
            success: true,
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                role: req.user.role
            }
        });

    }catch(error){
        console.error("GetMe Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

// UPDATE PROFILE CONTROLLER: Allows logged-in user to update name and optionally password
const updateProfile = async(req, res) => {
    try{
        const { name, currentPassword, newPassword } = req.body || {};

        const user = await User.findById(req.user._id).select('+password');
        if(!user){
            return res.status(404).json({
                success: false,
                message: "User Not Found!"
            });
        }

        if(name !== undefined){
            if(typeof name !== 'string' || !name.trim()){
                return res.status(400).json({
                    success: false,
                    message: "Name Cannot Be Empty!"
                });
            }
            user.name = name.trim();
        }

        if(newPassword !== undefined && newPassword !== ''){
            if(typeof currentPassword !== 'string' || !currentPassword){
                return res.status(400).json({
                    success: false,
                    message: "Current Password Is Required To Set A New Password!"
                });
            }
            const passwordCheck = validateStrongPassword(newPassword);
            if(!passwordCheck.valid){
                return res.status(400).json({
                    success: false,
                    message: passwordCheck.message
                });
            }

            const isMatch = await user.matchPassword(currentPassword);
            if(!isMatch){
                return res.status(401).json({
                    success: false,
                    message: "Current Password Is Incorrect!"
                });
            }

            user.password = newPassword;
        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Profile Updated Successfully!",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    }catch(error){
        console.error("Update Profile Error:", error);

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

module.exports = { register, login, getMe, updateProfile };