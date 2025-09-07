const express=require("express")
const {dbConnect}=require("./middlewares/dbConnect.js")
const port=process.env.PORT || 3000
const dotenv=require("dotenv")
const cors=require("cors")
const LibrarianRouter=require("./routes/librarian.js")
const UserRouter=require("./routes/user.js")





dotenv.config()
const app=express()


app.use(express.json())
app.use(cors())

app.use("/api/librarian",LibrarianRouter)
app.use("/api/user",UserRouter)

dbConnect()
app.listen(process.env.backendport,()=>console.log(`Server running on port ${process.env.backendport}`))


