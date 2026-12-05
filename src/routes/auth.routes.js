const express = require('express');
const authController = require('../controllers/auth.controller');
const router = express.Router();

router.post("/register",authController.UserRegisterController)


router.post("/login",authController.UserLoginController)


router.post("/logout",authController.userlogoutcontroller)

module.exports = router;