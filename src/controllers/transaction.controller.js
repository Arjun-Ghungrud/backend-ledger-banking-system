const transactionModel=require('../models/transaction.model')
const ledgerModel=require('../models/ledger.model')
const accountModel=require('../models/account.model')
const emailService=require('../services/email.service')
const { default: mongoose } = require('mongoose')
const accountmodel = require('../models/account.model')


async function createTransaction(req,res){
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({message:"Please provide all required fields"});
    }
    const fromUserAccount=await accountModel.findById({
        _id:fromAccount,
    })
    const toUserAccount=await accountModel.findById({
        _id:toAccount,
    })
    if(!fromUserAccount || !toUserAccount){
        return res.status(404).json({message:"One or both accounts not found"});
    }

    const istransactionExist=await transactionModel.findOne({
        idempotencyKey:idempotencyKey
    })
    if(istransactionExist){
        if(istransactionExist.status==="COMPLETED"){
            return res.status(200).json({
                message:"Transaction Already Processed"
            })
        }
        if(istransactionExist.status==="PENDING"){
            return res.status(202).json({
                message:"transaction is in process" 
            })
        }
        if(istransactionExist.status==="FAILED"){
            return res.status(500).json({
                message:"transaction is processing is Failed" 
            })
        }
        if(istransactionExist.status==="REVERSED"){
            return res.status(500).json({
                message:"transaction was reversed " 
            })
        }
    }

    if(fromUserAccount.status!=="ACTIVE" || toUserAccount.status!=="ACTIVE"){
        return res.status(400).json({
            message:"Both the account Must be active"
        })
    }

    const balance=await fromUserAccount.getBalance()
    if(balance<amount){
        return res.status(400).json({
            message:`Insufficient balance.current balance is ${balance},Unable to Process ${amount}`
        })
    }


    let transaction;
    try{
        const session=await mongoose.startSession()
        session.startTransaction()  

        transaction=(await transactionModel.create([{
            fromAccount,
            toAccount,
            amount,
            idempotencyKey,
            status:"PENDING"
        }],{session}) )  [0]
        
        const debitledgerEntry=await ledgerModel.create([{
            account: fromAccount,
            amount:amount,
            transaction:transaction._id,
            type:"DEBIT"
        }],{session})    

        await (()=>{
            return new Promise((resolve)=>setTimeout(resolve,15*1000))
        })()


        const creditledgerEntry=await ledgerModel.create([{
            account: toAccount,
            amount:amount,
            transaction:transaction._id,
            type:"CREDIT"
        }],{session})

        transaction.status="COMPLETED"
        await transaction.save({session})

        await session.commitTransaction()
        session.endSession()
    }catch(err){
        return res.status(400).json({
            message:"Transaction is being pending due to some issue,Please try after some time"
        })
    }
    await emailService.sendTransactionEmail(req.user.email,req.user.name,amount,toAccount)

    res.status(201).json({
        message:"Transaction completed Successfully",
        transaction:transaction
    })

}

async function createInitialfund(req,res) {
    const {toAccount,amount,idempotencyKey}=req.body
    if(!toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message:"toAccount amount idempotencyKey are required"
        })
    }
    const touseraccount = await accountModel.findById(toAccount);
    if(!touseraccount){
        return res.status(400).json({
            message:"Invalid toAccount"
        })
    }
    const fromuseraccount=await accountmodel.findOne({
        user:req.user._id
    })
    if(!fromuseraccount){
        return res.status(400).json({
            message:"Account Not Found"
        })
    }
    const session=await mongoose.startSession()
    session.startTransaction()
    const transaction=(await transactionModel.create([{
        fromAccount:fromuseraccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status:"PENDING",
    }],{session}))

    const debitledgerentries=await ledgerModel.create([{
        account:fromuseraccount._id,
        amount:amount,
        transaction:transaction._id,
        type:"DEBIT"
    }],{session})


   
    const creditledgerentries=await ledgerModel.create([{
        account:toAccount,
        amount:amount,
        transaction:transaction._id,
        type:"CREDIT"
    }],{session})


    await session.commitTransaction()
    session.endSession()

    return res.status(201).json({
        message:"initial funds transaction completed successfully",
        transaction:transaction
    })
}

module.exports={createTransaction,createInitialfund}