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

        return res.status(500).json({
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
            myGroups = Group.find({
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

const getGroupById = async(req, res) => {
    try{
        const id = req.params.id;
        if(!mongoose.Types.ObjectId.isValid(id)){
            return res.status(400).json({
                success: false,
                message: "Invalid ID!"
            });
        }

        const group = await Group.findById(id).populate('createdBy', 'name email').populate('members', 'name email role');

        if(!group){
            return res.status(404).json({
                success: false, 
                message: "Group Does Not Exist!"
            });
        }

        const isOwner = group.createdBy && group.createdBy._id.toString() === req.user._id.toString();
        const isMember = group.members.some(member => member._id.toString() === req.user._id.toString());

        if(isOwner || isMember){
            return res.status(200).json({
                success: true,
                group
            });
        }

        return res.status(403).json({
            success: false,
            message: "Access Denied!"
        });
    }catch(error){
        console.error("Get Group By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

const joinGroup = async(req, res) => {
    try{
        const {inviteCode} = req.body || {};

        if(typeof inviteCode !== 'string' || !inviteCode.trim()){
            return res.status(400).json({
                success: false,
                message: "Invite Code is Required!"
            });
        }

        const normalizedInviteCode = inviteCode.trim().toUpperCase();

        const group = await Group.findOne({ inviteCode: normalizedInviteCode });

        if(!group){
            return res.status(404).json({
                success: false,
                message: "Invalid Invite Code!"
            });
        }

         if(group.members.some(m => m.toString() === req.user._id.toString())){
            return res.status(409).json({
                success: false,
                message: "You Are Already A Member Of This Group!"
            });
        }

        group.members.push(req.user._id);
        await group.save();

        return res.status(200).json({
            success: true,
            message: "Group Joined Successfully!",
            group : {
                id: group._id,
                name: group.name,
                description: group.description
            }
        });

    }catch(error){
        console.error("Join Group Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }    
};

const removeMember = async(req, res) => {
    try{
        const id = req.params.id;
        const memberId = req.params.memberId;

        if(!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(memberId)){
            return res.status(400).json({
                success: false,
                message: "Invalid Group ID or Member ID!"
            });
        }

        const group = await Group.findById(id);
        if(!group){
            return res.status(404).json({
                success: false,
                message: "Group Not Found!"
            });
        }

        if(group.createdBy.toString() !== req.user._id.toString()){
            return res.status(403).json({
                success: false,
                message: "Access Denied!"
            });
        }

        const memberExists = group.members.some(member => member.toString() === memberId);

        if(!memberExists){
            return res.status(404).json({
                success: false,
                message: "Member Not Found!"
            });
        }

        group.members.pull(memberId);
        await group.save();

        return res.status(200).json({
            success: true,
            message: "Member Removed Successfully!"
        });

    }catch(error){
        console.error("Remove Member Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

module.exports = {createGroup, getMyGroups, getGroupById, joinGroup, removeMember};