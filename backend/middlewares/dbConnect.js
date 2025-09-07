const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();
const mongoUrl = process.env.mongourl;

const dbConnect = async () => {
    try {
        await mongoose.connect(mongoUrl);
        console.log("Database connected");
    } catch (error) {
        console.log(error);
    }
};

module.exports=({
    dbConnect:dbConnect
})