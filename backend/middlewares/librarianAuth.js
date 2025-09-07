const express=require("express")
const jwt=require("jsonwebtoken")
const dotenv=require("dotenv")
dotenv.config()
const AdminSecretKey=process.env.AdminSecretKey

const LibrarianAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, AdminSecretKey);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ message: "Unauthorized" });
    }
};

module.exports = LibrarianAuth;