const userModel = require("../model/user.model")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const generateOTP = require("./utils/otp.utils")
const transport = require("../config/mail.config")

const createToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: "2h"
    })
}

const getSafeUser = (user) => {
    const safeUser = user.toObject()
    delete safeUser.password
    delete safeUser.otp
    delete safeUser.otpExpiry
    return safeUser
}

const registerUser = async (req, res) => {
    try {
        const { email, password, userName } = req.body

        if (!email || !password || !userName) {
            return res.status(400).json({ success: false, message: "All fields are required" })
        }

        if (password.length < 6) {
            return res.status(400).json({ success: false, message: "Password must be at least 6 characters" })
        }

        const normalizedEmail = email.toLowerCase().trim()
        const userAlreadyExist = await userModel.findOne({ email: normalizedEmail })

        if (userAlreadyExist) {
            return res.status(409).json({ success: false, message: "User already exists" })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const user = await userModel.create({
            email: normalizedEmail,
            password: hashedPassword,
            userName
        })

        const token = createToken(user._id)

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 2 * 60 * 60 * 1000
        })

        return res.status(201).json({ success: true, token, user: getSafeUser(user) })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ success: false, message: "All fields are required" })
        }

        const user = await userModel.findOne({ email: email.toLowerCase().trim() })

        if (!user) {
            return res.status(400).json({ success: false, message: "Invalid email or password" })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Invalid email or password" })
        }

        const token = createToken(user._id)

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 2 * 60 * 60 * 1000
        })

        return res.status(200).json({ success: true, token, user: getSafeUser(user) })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const forgetPassword = async (req, res) => {
    try {
        const { email } = req.body

        if (!email) {
            return res.status(400).json({ success: false, message: "Email is required" })
        }

        const user = await userModel.findOne({ email: email.toLowerCase().trim() })

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" })
        }

        if (!transport) {
            return res.status(500).json({ success: false, message: "Email service is not configured" })
        }

        const otp = generateOTP()

        user.otp = await bcrypt.hash(otp, 10)
        user.otpExpiry = Date.now() + 5 * 60 * 1000

        await user.save()

        await transport.sendMail({
            from: process.env.USER_MAIL,
            to: user.email,
            subject: "Reset your password",
            text: `Your password reset OTP is ${otp}. It will expire in 5 minutes.`
        })

        return res.status(200).json({ success: true, message: "Password reset OTP sent to email" })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body

        if (!email || !otp || !newPassword) {
            return res.status(400).json({ success: false, message: "Email, OTP, and new password are required" })
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: "Password must be at least 6 characters" })
        }

        const user = await userModel.findOne({ email: email.toLowerCase().trim() })

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" })
        }

        if (!user.otp || !user.otpExpiry) {
            return res.status(400).json({ success: false, message: "No reset OTP found. Please request a new OTP" })
        }

        const isOtpMatch = await bcrypt.compare(otp, user.otp)

        if (!isOtpMatch) {
            return res.status(400).json({ success: false, message: "Invalid OTP" })
        }

        if (user.otpExpiry < Date.now()) {
            return res.status(400).json({ success: false, message: "OTP expired. Please request a new OTP" })
        }

        user.password = await bcrypt.hash(newPassword, 10)
        user.otp = null
        user.otpExpiry = null

        await user.save()

        return res.status(200).json({ success: true, message: "Password reset successfully" })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const getProfile = async (req, res) => {
    return res.status(200).json({ success: true, user: req.user })
}

const logoutUser = async (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict"
    })

    return res.status(200).json({ success: true, message: "Logged out successfully" })
}

module.exports = {
    registerUser,
    loginUser,
    forgetPassword,
    resetPassword,
    getProfile,
    logoutUser
}
