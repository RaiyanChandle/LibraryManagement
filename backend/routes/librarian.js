const express=require("express")
const LibrarianRouter=express.Router()
const { Librarian, Library, Book, User, Transaction } = require("../models/db");
const mongoose = require('mongoose');
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();
const AdminSecretKey = process.env.AdminSecretKey;
const librarianAuth = require("../middlewares/librarianAuth");


// LibrarianRoutes
LibrarianRouter.post("/signup",async (req,res)=>{
    try{
        const {name,email,password}=req.body
        const librarian=await Librarian.create({name,email,password})
        res.status(201).json({message:"Librarian created successfully",librarian:librarian})
    }
    catch(error){
        res.status(500).json({message:error.message})
    }
})


LibrarianRouter.post("/signin", async (req, res) => {
  const { email, password } = req.body;
  try {
    const librarian = await Librarian.findOne({ email: email, password: password });
    if (!librarian) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    const library = await Library.findOne({ librarian: librarian._id });
    let tokenPayload = { email: librarian.email, _id: librarian._id };
    if (library) {
      tokenPayload.library_id = library._id;
    }
    const token = jwt.sign(tokenPayload, AdminSecretKey, { expiresIn: "1h" });
    res.status(200).json({
      message: library ? "Librarian signed in successfully" : "Librarian signed in, no library yet",
      token: token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});



// LibraryRoutes
LibrarianRouter.post("/library",librarianAuth,async (req,res)=>{
    const {name,location}=req.body
    try{
        const library=await Library.create({name,location,librarian:req.user._id})
        res.status(201).json({message:"Library created successfully",library:library})
    }
    catch(error){
        res.status(500).json({message:error.message})
    }
})

LibrarianRouter.get("/library",librarianAuth,async (req,res)=>{
    const _id=req.user._id;
    try{
        const library=await Library.findOne({librarian:_id});
        res.status(200).json({message:"Libraries fetched successfully",library:library});
    }catch(error){
        res.status(500).json({message:error.message})
    }
})


// BookRoutes
const QRCode = require('qrcode');

LibrarianRouter.post("/book", librarianAuth, async (req, res) => {
    const { title, author, isbn } = req.body;
    try {
        // Create book without QR first
        let book = await Book.create({ title, author, isbn, library: req.user.library_id });
        // Generate QR code with book id and library id
        const qrData = JSON.stringify({ bookId: book._id, libraryId: req.user.library_id });
        const qrCodeBase64 = await QRCode.toDataURL(qrData);
        // Update book with QR code
        book.qrCode = qrCodeBase64;
        await book.save();
        const libraryDoc = await Library.findOne({ librarian: req.user._id });
        libraryDoc.books.push(book._id);
        await libraryDoc.save();
        res.status(201).json({ message: "Book created successfully", book: book });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

LibrarianRouter.get("/book",librarianAuth,async (req,res)=>{
    try{
        const libraryId=req.user.library_id;
        const books=await Book.find({library:libraryId});
        res.status(200).json({message:"Books fetched successfully",books:books})
    }catch(error){
        console.log(error)
        res.status(500).json({message:error.message})
    }
})

// UserRoutes
LibrarianRouter.post("/members", librarianAuth, async (req, res) => {
    const { name, email, password } = req.body;
    try {
        // Check for duplicate email
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "A user with this email already exists." });
        }
        const library = await Library.findOne({ librarian: req.user._id });
        if (!library) {
            return res.status(404).json({ message: "Library not found for this librarian." });
        }
        // Generate unique memberId
        let memberId;
        let isUnique = false;
        while (!isUnique) {
          memberId = 'MEM' + Math.floor(100000 + Math.random() * 900000);
          const existing = await User.findOne({ memberId });
          if (!existing) isUnique = true;
        }
        const user = await User.create({ name, email, password, library: library._id, memberId});
        const qrData = JSON.stringify({ memberId: user.memberId, userId: user._id, libraryId: library._id });
        const qrCodeBase64 = await QRCode.toDataURL(qrData);
        user.qrCode = qrCodeBase64;
        await user.save()
        library.members.push(user._id);
        await library.save();
        res.status(201).json({ message: "Member created successfully", user: user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});



LibrarianRouter.get("/members", librarianAuth, async (req, res) => {
    try {
      const libraryId = req.user.library_id;
      const { page = 1, limit = 10, search = "" } = req.query;
      const query = { library: libraryId };
      if (search) {
        const searchRegex = new RegExp(search, "i");
        query.$or = [{ name: searchRegex }, { email: searchRegex }];
      }
      const members = await User.find(query)
        .select("name email qrCode memberId")
        .sort({ name: 1 })
        .limit(parseInt(limit))
        .skip((parseInt(page) - 1) * parseInt(limit));
      const totalCount = await User.countDocuments(query);
      res.status(200).json({
        members,
        totalCount,
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        currentPage: parseInt(page),
      });
    } catch (error) {
      res.status(500).json({ message: "Error fetching members" });
    }
  });

// Get borrowed books for a specific member
LibrarianRouter.get("/member/:id/borrowed", librarianAuth, async (req, res) => {
  try {
    const libraryId = req.user.library_id;
    const memberId = req.params.id;
    // Only allow access to members in this library
    const user = await User.findOne({ _id: memberId, library: libraryId }).populate({
      path: 'borrowedBooks',
      model: 'Book',
    });
    if (!user) return res.status(404).json({ message: "Member not found in your library" });
    res.status(200).json({ borrowedBooks: user.borrowedBooks || [] });
  } catch (error) {
    res.status(500).json({ message: "Error fetching borrowed books" });
  }
});

// Get book statistics for librarian's library
// Get book statistics
LibrarianRouter.get("/books/stats", librarianAuth, async (req, res) => {
    try {
        const libraryId = req.user.library_id;
        
        // Get total books in the library
        const totalBooks = await Book.countDocuments({ library: libraryId });
        
        // Get available books (not borrowed)
        const availableBooks = await Book.countDocuments({ 
            library: libraryId, 
            status: 'available' 
        });
        
        // Get issued books
        const issuedBooks = await Book.countDocuments({ 
            library: libraryId, 
            status: 'borrowed' 
        });
        
        // Get books issued today
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const issuedToday = await Transaction.countDocuments({
            library: libraryId,
            borrowDate: { $gte: today },
            status: 'borrowed'
        });
        
        res.status(200).json({
            totalBooks,
            availableBooks,
            issuedBooks,
            issuedToday
        });
        
    } catch (error) {
        console.error("Error fetching book stats:", error);
        res.status(500).json({ message: "Error fetching book statistics" });
    }
});

// Get paginated books with search
LibrarianRouter.get("/books", librarianAuth, async (req, res) => {
    try {
        const libraryId = req.user.library_id;
        const { page = 1, limit = 10, search = '' } = req.query;
        
        // Create search query
        const query = { library: libraryId };
        
        if (search) {
            const searchRegex = new RegExp(search, 'i');
            query.$or = [
                { title: searchRegex },
                { author: searchRegex },
                { isbn: searchRegex }
            ];
        }
        
        // Get paginated books
        const books = await Book.find(query)
            .select('title author isbn status qrCode')
            .sort({ title: 1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit));
        
        // Get total count for pagination
        const totalCount = await Book.countDocuments(query);
        
        res.status(200).json({
            books,
            totalCount,
            totalPages: Math.ceil(totalCount / parseInt(limit)),
            currentPage: parseInt(page)
        });
        
    } catch (error) {
        console.error("Error fetching books:", error);
        res.status(500).json({ message: "Error fetching books" });
    }
});

// Edit a book
LibrarianRouter.put("/books/:id", librarianAuth, async (req, res) => {
    try {
        const bookId = req.params.id;
        const libraryId = req.user.library_id;
        const { title, author, isbn } = req.body;

        // Verify the book belongs to the librarian's library
        const book = await Book.findOne({ _id: bookId, library: libraryId });
        if (!book) {
            return res.status(404).json({ message: "Book not found or access denied" });
        }

        // Prevent editing if book is currently borrowed (optional, can remove if not needed)
        // if (book.status === 'borrowed') {
        //     return res.status(400).json({ message: "Cannot edit a book that is currently borrowed" });
        // }

        book.title = title;
        book.author = author;
        book.isbn = isbn;
        await book.save();
        res.status(200).json({ message: "Book updated successfully", book });
    } catch (error) {
        console.error("Error updating book:", error);
        res.status(500).json({ message: "Error updating book" });
    }
});

// Delete a book
LibrarianRouter.delete("/books/:id", librarianAuth, async (req, res) => {
    try {
        const bookId = req.params.id;
        const libraryId = req.user.library_id;
        
        // Verify the book belongs to the librarian's library
        const book = await Book.findOne({ _id: bookId, library: libraryId });
        
        if (!book) {
            return res.status(404).json({ message: "Book not found or access denied" });
        }
        
        // Check if the book is currently borrowed
        if (book.status === 'borrowed') {
            return res.status(400).json({ message: "Cannot delete a book that is currently borrowed" });
        }
        
        // Delete the book
        await Book.findByIdAndDelete(bookId);
        
        // Remove the book from the library's books array
        await Library.findByIdAndUpdate(libraryId, {
            $pull: { books: bookId }
        });
        
        res.status(200).json({ message: "Book deleted successfully" });
        
    } catch (error) {
        console.error("Error deleting book:", error);
        res.status(500).json({ message: "Error deleting book" });
    }
});



// Delete a member


//transactions
LibrarianRouter.post("/issue",librarianAuth,async (req,res)=>{
    try{
        const libraryId = req.user.library_id;
        const {bookId,userId}=req.body
        const borrowDate=new Date()
        const transaction=await Transaction.create({book:bookId,user:userId,library:libraryId,borrowDate:borrowDate})
           const book=await Book.findOne({ _id: bookId })
           book.status = "borrowed";
           book.borrowedBy = userId;
           book.transactions.push(transaction._id);
           await book.save();
        const user=await User.findOne({ _id: userId })
        user.borrowedBooks.push(bookId)
        user.transactions.push(transaction._id)
        await user.save()
        res.status(201).json({message:"Transaction created successfully",transaction:transaction})
    }catch(error){
        console.log(error)
        res.status(500).json({message:error.message})
    }
})

LibrarianRouter.put("/return",librarianAuth,async (req,res)=>{
    try{
        const libraryId = req.user.library_id;
        const {bookId,userId}=req.body
        const returnDate=new Date()
        const transaction = await Transaction.findOneAndUpdate(
  { book: bookId, user: userId, library: libraryId, status: 'borrowed' },
  { returnDate: returnDate, status: 'returned' },
  { new: true }
);
        const book=await Book.findOne({ _id: bookId })
        book.status="available"
        book.borrowedBy=null
        await book.save()
        const user=await User.findOne({ _id: userId })
        user.borrowedBooks.pull(bookId)
        await user.save()
        res.status(201).json({message:"Transaction updated successfully",transaction:transaction})
    }catch(error){
        console.log(error)
        res.status(500).json({message:error.message})
    }
})

// Return book by QR (bookId only)
LibrarianRouter.post("/return-by-qr", librarianAuth, async (req, res) => {
    try {
        const libraryId = req.user.library_id;
        const { bookId } = req.body;
        if (!bookId) return res.status(400).json({ message: "bookId is required" });
        // Find the transaction with this book, for this library, status borrowed
        const transaction = await Transaction.findOne({ book: bookId, library: libraryId, status: 'borrowed' });
        if (!transaction) return res.status(404).json({ message: "No borrowed transaction found for this book" });
        // Mark as returned
        transaction.returnDate = new Date();
        transaction.status = 'returned';
        await transaction.save();
        // Update book status
        const book = await Book.findById(bookId);
        if (book) {
            book.status = 'available';
            book.borrowedBy = null;
            await book.save();
        }
        // Update user borrowedBooks
        const user = await User.findById(transaction.user);
        if (user) {
            user.borrowedBooks.pull(bookId);
            await user.save();
        }
        res.status(200).json({ message: "Book returned by QR successfully", transaction });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
});

module.exports = LibrarianRouter;