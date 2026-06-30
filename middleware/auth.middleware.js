const jwt = require("jsonwebtoken")
const userModel = require("../model/user.model")

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization
        const bearerToken = authHeader && authHeader.startsWith("Bearer ")
            ? authHeader.split(" ")[1]
            : null
        const token = req.cookies.token || bearerToken

        if (!token) {
            return res.status(401).json({ success: false, message: "Unauthorized: token required" })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const user = await userModel.findById(decoded.id).select("-password -otp -otpExpiry")

        if (!user) {
            return res.status(401).json({ success: false, message: "Unauthorized: user not found" })
        }

        req.user = user
        next()
    } catch (error) {
        return res.status(401).json({ success: false, message: "Unauthorized: invalid or expired token" })
    }
}

module.exports = authMiddleware
