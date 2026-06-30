const nodemailer = require('nodemailer');
require("dotenv").config()

if (!process.env.USER_MAIL || !process.env.USER_PASS) {
    console.warn("Mail credentials are missing. Set USER_MAIL and USER_PASS in .env to send password reset OTPs.")
    module.exports = null
    return
}

const transport = nodemailer.createTransport({
    service:"gmail",
    auth:{
        user:process.env.USER_MAIL,
        pass:process.env.USER_PASS,
    }
})

transport.verify((err, success)=>{
    if (err) {
        console.error("Error",err);
    }else{
        console.log("Success");
        
    }
})

module.exports = transport
