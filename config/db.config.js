const mongoose = require("mongoose")

const connectToDB = async () => {
    try {
        const con = mongoose.connect(process.env.MONGODB_URI)

        console.log("Connected to DB");
        
    } catch (error) {
        console.error("Error:",error);
        process.exit(1)
    }
}


module.exports = connectToDB