const mongoose = require('mongoose');


const userSchema = new mongoose.Schema({
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true
    },
    password:{
        type:String,
        required:true
    },
    userName:{
        type:String,
        required:true,
        trim:true
    },
    otp:{
        type:String,
        default:null
    },
    otpExpiry:{
        type:Date,
        default:null
    }
},{timestamps:true})

const userModel = mongoose.model("user",userSchema)

module.exports = userModel


