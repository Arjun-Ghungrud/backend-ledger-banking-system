const usermodel=require('../models/user.model')
const jwt=require('jsonwebtoken')

const tokenBlacklistmodel=require("../models/blacklist.model")



async function authmiddleware(req,res,next){
    const token=req.cookies.token || req.headers.authorization?.split(" ")[1]
    if(!token){
        return res.status(401).json({
            message:"Unauthorized",
            status:"missing token"
        })
    }
    const isBlacklisted=await tokenBlacklistmodel.findOne({token})
    if(isBlacklisted){
        return res.status(401).json({
            message:"Unauthorized access,Token Invalid"
        })
    }

    try{
        const decoded=jwt.verify(token,process.env.JWT_SECRET)
        const user=await usermodel.findById(decoded.userId)
        req.user=user
        return next()
    }catch(err){
        return res.status(401).json({
            message:"Unauthorized access,invalid token",
        })
    }
}


async function authsystemuserMiddleware(req,res,next) {
    
    const token=req.cookies.token || req.headers.authorization?.split(" ")[1]
    if(!token){
        return res.status(401).json({
            message:"Unauthorized token access,token is missing"
        })
    }
    const isBlacklisted=await tokenBlacklistmodel.findOne({token})
    if(isBlacklisted){
        return res.status(401).json({
            message:"Unauthorized access,Token Invalid"
        })
    }
    try{
        const decoded=jwt.verify(token,process.env.JWT_SECRET)
        const user=await usermodel.findById(decoded.userId).select("+systemUser")
        if(!user.systemUser){
            return res.status(403).json({
                message:"Not a System user"
            })
        }
        req.user=user
        return next()
    }catch(err){
        return res.status(401).json({
            message:"Unauthorized token access,token is missing"
        })
    }
}

module.exports={authmiddleware,authsystemuserMiddleware}