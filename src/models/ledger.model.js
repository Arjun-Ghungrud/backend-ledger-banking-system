const mongoose=require('mongoose')
const ledgerSchema=new mongoose.Schema({
    account:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Account",
        required:[true,"Ledger must be associated with an account"],
        index:true,
        immutable:true
    },
    amount:{
        type:Number,
        required:[true,"Ledger amount is required"],
        immutable:true
    },
    transaction:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Transaction",
        required:[true,"Ledger must be associated with a transaction"],
        index:true,
        immutable:true
    },
    type:{
        type:String,
        enum:{
            values:["CREDIT","DEBIT"],
            message:"Type must be either CREDIT or DEBIT"
        },
        required:[true,"Ledger type is required"],
        immutable:true
    }
})

function preventledgerModification(next){
    throw new Error("Ledger entries cannot be modified or deleted")
}

ledgerSchema.pre("findOneAndUpdate",preventledgerModification)
ledgerSchema.pre("updateOne",preventledgerModification)
ledgerSchema.pre("deleteOne",preventledgerModification)
ledgerSchema.pre("remove",preventledgerModification)
ledgerSchema.pre("deleteMany",preventledgerModification)
ledgerSchema.pre("updateMany",preventledgerModification)
ledgerSchema.pre("findOneAndDelete",preventledgerModification)  
ledgerSchema.pre("findOneAndReplace",preventledgerModification)


const ledgermodel=mongoose.model("Ledger",ledgerSchema)
module.exports=ledgermodel
