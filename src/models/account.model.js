const mongoose=require("mongoose");
const ledgerModel=require("./ledger.model")


const accountSchema= new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:[true,"Account must be associated with a user"],
        index:true
    },
    status: {
        type: String,
        enum: {
            values: ["ACTIVE", "CLOSED", "FROZEN"],
            message: "Status must be either ACTIVE, CLOSED, or FROZEN"
        },
        default: "ACTIVE"
    },
    currency:{
        type:String,
        required:[true,"Currency is required"],
        default:"INR"
    }

},{
    timestamps:true
})

accountSchema.index({user:1,status:1})

accountSchema.methods.getBalance=async function () {
    const balancedata=await ledgerModel.aggregate([
        {$match:{account:this._id}},
        {
            $group:{
                _id:null,
                totalDebit:{
                    $sum:{
                        $cond:[
                            {$eq:["$type","DEBIT"]},
                            "$amount",
                            0
                        ]
                    }
                },
                totalCredit:{
                    $sum:{
                        $cond:[
                            {$eq:["$type","CREDIT"]},
                            "$amount",
                            0
                        ]
                    }
                }
            }
        },
        {
            $project:{
                _id:0,
                balance:{$subtract:["$totalCredit","$totalDebit"]}
            }
        }
    ])

    if(balancedata.length===0){
        return 0
    }
    return balancedata[0].balance
}

const accountmodel=mongoose.model("Account",accountSchema)
module.exports=accountmodel