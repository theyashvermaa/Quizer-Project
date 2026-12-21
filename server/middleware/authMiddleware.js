const jwt = require('jsonwebtoken');
const User = require('../models/User');

// THIS MIDDLEWARE CHECKS THE GENUINITY OF THE LOGGED IN USER
const protect = async(req, res, next) => {
    try{
        const authHeader = req.headers.authorization;

        if(!authHeader || !authHeader.startsWith('Bearer ')){
           return res.status(401).json({
            success: false,
            message: "Not Authorized"
           }); 
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        if(!user){
            return res.status(401).json({
                success: false,
                message: "User Not Found!"
            });
        }

        req.user = user; 
        next();

    }catch(error){
        console.error("Token Error:", error);

        return res.status(401).json({
            success: false,
            message: "Invalid or Expired Token!"
        });
    }
};

// THIS MIDDLEWARE CHECKS THE ALLOWANCE PERMIT OF THE USER, 
// IF HE IS ALLOWED TO DO THIS AND THAT THINGS OR NOT...
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if(!req.user || !allowedRoles.includes(req.user.role)){
            return res.status(403).json({
                success: false,
                message: "Access Denied!"
            });
        }
        next();
    };
};

module.exports = {protect, authorize};