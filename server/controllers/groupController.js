const crypto = require('crypto');
const mongoose = require('mongoose');
const Group = require('../models/Group');

const generateUniqueInviteCode = async() => {
    let inviteCode;   
    let existingGroup;
    
    while(!inviteCode || existingGroup){
        inviteCode = crypto.randomBytes(4).toString('hex').toUpperCase();
        existingGroup = await Group.exists({inviteCode});
    }
    return inviteCode;
}

const createGroup = async(req, res) => {
    try{
        const { name, description } = req.body || {};

        if(typeof name !== 'string' || !name.trim()){
            return res.status(400).json({
                success: false,
                message: "Name Is Required!"
            });
        }
        
        const inviteCode = await generateUniqueInviteCode();
        const group = await Group.create({
            name: name.trim(),
            description,
            createdBy: req.user._id,
            inviteCode
        });

        return res.status(201).json({
            success: true,
            group
        });

    }catch(error){
        console.error("Create Group Error:", error);

        return res.status(400).json({
            success: false,
            message: "Internal Server Error!"
        });
    }    
};


const getMyGroups = async(req, res) =>{
    try{
        let myGroups;

        if(req.user.role === 'admin'){
            myGroups = Group.find({
                createdBy: req.user._id
            });
        }
        else{
            myGroups = Group.findMany({
                members: req.user._id
            });
        }

        const groups = await myGroups.populate('createdBy', 'name email').sort({createdAt: -1});

        return res.status(200).json({
            success: true,
            count: groups.length,
            groups
        });

    }catch(error){
        console.error("Get My Groups Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};
