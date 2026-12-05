const accountmodel=require('../models/account.model')


async function createaccount(req,res) {
    const user=req.user
    const account=await accountmodel.create({
        user:user._id
    })
    res.status(201).json({
        account
    })
}


async function getUserAccountController(req,res) {
    const account=await accountmodel.find({user:req.user._id})

    res.status(200).json({
        account
    })
}


async function getbalanceaccountController(req, res) {
    const { accountId } = req.params;

    const account = await accountmodel.findOne({
        _id: accountId,
        user: req.user._id
    });

    if (!account) {
        return res.status(404).json({
            message: "Account not found"
        });
    }

    const balance = await account.getBalance();

    return res.status(200).json({
        accountId: account._id,
        balance: balance
    });
}
module.exports = { createaccount,getUserAccountController, getbalanceaccountController };