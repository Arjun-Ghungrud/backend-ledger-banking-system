const {Router}=require('express');
const authmiddleware=require('../middleware/auth.middleware')
const transactionController=require("../controllers/transaction.controller")
const transactionRoutes=Router()

transactionRoutes.post("/",authmiddleware.authmiddleware,transactionController.createTransaction)

transactionRoutes.post("/system/initialfund",authmiddleware.authsystemuserMiddleware,transactionController.createInitialfund)

module.exports=transactionRoutes