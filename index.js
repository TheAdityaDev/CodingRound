const express = require("express")
const userRoutes = require("./routes/user.routes")
const connectToDB = require("./config/db.config")
const app = express()
const cookieParser = require("cookie-parser")
require("dotenv").config()

const port = process.env.PORT || 3000
connectToDB()

app.use(express.json())
app.use(cookieParser())


app.use("/user", userRoutes)

app.listen(port,()=>{
    console.log(`Server is ${port}`);
    
})