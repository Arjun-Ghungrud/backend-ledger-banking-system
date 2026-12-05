const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const emailService = require('../services/email.service')
const tokenblacklist=require("../models/blacklist.model");
const tokenblacklistmodel = require('../models/blacklist.model');
async function UserRegisterController(req, res) {
    try {
        const { email, password, name } = req.body;

        // Check whether user already exists
        const isExist = await userModel.findOne({ email });

        if (isExist) {
            return res.status(422).json({
                message: "Email already exists",
                status: "failed"
            });
        }

        // Create new user
        const user = new userModel({
            email,
            password,
            name
        });

        await user.save();

        // Generate JWT token
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "3d" }
        );

        // Send welcome email
        await emailService.sendregisterEmail(user.email, user.name);

        // Store token in cookie
        res.cookie("token", token);

        return res.status(201).json({
            message: "User registered successfully",
            status: "success",
            user: {
                _id: user._id,
                email: user.email,
                name: user.name
            },
            token
        });

    } catch (error) {
        console.error("Registration Error:", error);

        return res.status(500).json({
            message: error.message,
            status: "failed"
        });
    }
}


async function UserLoginController(req, res) {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email}).select("+password");
    if(!user){
        return res.status(401).json({
            message: "invalid email or password" 
        })
    }

    const isvalidpassword=user.comparePassword(password)
    if(!isvalidpassword){
        return res.status(401).json({
            message: "invalid email or password"
        })
    }
    const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "3d" }
    );
    res.cookie("token", token);
    return res.status(200).json({
        message: "User logged in successfully",
        status: "success",
        user: {
            _id: user._id,
            email: user.email,
            name: user.name
        },
        token
    });
}


async function userlogoutcontroller(req,res) {
    const token=req.cookies.token || req.header.authorization?.split(" ")[1]

    if(!token){
        return res.status(200).json({
            message:"User logout Successfully"
        })
    }
    res.cookie("token","")

    await tokenblacklistmodel.create({
        token:token
    })
    res.status(200).json({
        message:"User logout sucessfully"
    })
}


module.exports = { UserRegisterController, UserLoginController, userlogoutcontroller };
