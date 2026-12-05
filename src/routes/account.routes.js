const express= require('express');
const authmiddleware=require('../middleware/auth.middleware')
const accountcontroller=require('../controllers/account.controller')

const router= express.Router();


router.post("/",authmiddleware.authmiddleware,accountcontroller.createaccount)


router.get("/",authmiddleware.authmiddleware,accountcontroller.getUserAccountController)


router.get("/balance/:accountId",authmiddleware.authmiddleware,accountcontroller.getbalanceaccountController)

module.exports= router;
