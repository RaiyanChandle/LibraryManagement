const express = require("express");
const UserRouter = express.Router();
const { User, Library, Book,Transaction } = require("../models/db");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();
const AdminSecretKey = process.env.AdminSecretKey;

const userAuth = require("../middlewares/userAuth");
// Get current user details
UserRouter.get("/me", userAuth, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: "User not found" });
        res.status(200).json({ user });
    } catch (error) {
        res.status(401).json({ message: error.message });
    }
});

UserRouter.post("/signin", async (req, res) => {
    const { email, password } = req.body
    try {
        const user = await User.findOne({ email: email, password: password })
        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" })
        }
        const library = await Library.findOne({ members: user._id })
        let tokenPayload = { email: user.email, _id: user._id }
        if (library) {
            tokenPayload.library_id = library._id
        }
        const token = jwt.sign(tokenPayload, AdminSecretKey, { expiresIn: "1h" })
        res.status(200).json({ message: library ? "User signed in successfully" : "User signed in, no library yet", token: token })
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: error.message })
    }
})


//borrow
UserRouter.post("/borrow", (req, res) => {
    res.send("borrow")
})

//book
UserRouter.post("/borrowbook", userAuth, async (req, res) => {
    try {
        const userId = req.user._id;
        const { bookId } = req.body;
        if (!bookId) return res.status(400).json({ message: "bookId required" });
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });
        const book = await Book.findById(bookId);
        if (!book) return res.status(404).json({ message: "Book not found" });
        // Check if user already borrowed this book
        if (user.borrowedBooks.includes(bookId)) return res.status(400).json({ message: "You have already borrowed this book" });
        if (book.status === 'borrowed') return res.status(400).json({ message: "Book already borrowed" });
        // Mark book as borrowed
        book.status = 'borrowed';
        book.borrowedBy = userId;
        // Add book to user's borrowedBooks
        user.borrowedBooks.push(bookId);
        // Create transaction
        const transaction = await Transaction.create({
            book: bookId,
            user: userId,
            library: book.library,
            borrowDate: new Date(),
            status: 'borrowed'
        });
        // Link transaction to book and user
        if (!book.transactions) book.transactions = [];
        if (!user.transactions) user.transactions = [];
        book.transactions.push(transaction._id);
        user.transactions.push(transaction._id);
        await transaction.save();
        await Promise.all([book.save(), user.save()]);
        res.status(201).json({ message: "Book issued successfully", transaction });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

UserRouter.get("/borrowbook", (req, res) => {
    res.send("getBorrowBook")
})

UserRouter.get("/books", userAuth, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: "User not found" });
        const books = await Book.find({ library: user.library });
        res.status(200).json({ books });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

UserRouter.get("/borrowed", userAuth, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('borrowedBooks');
        if (!user) return res.status(404).json({ message: "User not found" });
        res.status(200).json({ books: user.borrowedBooks });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

//transactions
UserRouter.get("/transactions", (req, res) => {
    res.send("getTransactions")
})

//receipt
module.exports = UserRouter;
