const mongoose=require("mongoose")



const tokenblacklistSchema=new mongoose.Schema({
    token:{
        type:String,
        required:[true,"Token is required to blacklist"],
        unique:[true,"Token is already blacklisted"]
    },
    blacklistedAt:{
        type:Date,
        default:Date.now,
        immutable:true,
    }
},{
    timestamps:true
})

tokenblacklistSchema.index({createdAt:1},{
    expireAfterSeconds:60*60*24*3 
})

const tokenblacklistmodel=mongoose.model("tokenBlacklist",tokenblacklistSchema)

module.exports=tokenblacklistmodel