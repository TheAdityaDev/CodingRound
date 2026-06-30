const express = require("express")
const router = express.Router();
const userController = require("../controller/user.controller")
const authMiddleware = require("../middleware/auth.middleware")


router.post("/register", userController.registerUser)

router.post("/login",userController.loginUser)

router.post("/forget-password", userController.forgetPassword)

router.post("/reset-password", userController.resetPassword)

router.get("/profile", authMiddleware, userController.getProfile)

router.post("/logout", userController.logoutUser)

module.exports = router
