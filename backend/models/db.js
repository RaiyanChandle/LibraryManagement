const mongoose = require("mongoose");
const Schema=mongoose.Schema

const librarySchema=new Schema({
    name:{
        type:String,
        required:true
    },
    librarian:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Librarian"
    },
    location:{
        type:String,
        required:true
    },
    books:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Book"
    }],
    members:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }]
})


const bookSchema = new Schema({
    title: String,
    author: String,
    isbn: { type: String, unique: true },
    qrCode: String, // URL or base64 of QR image
    status: { type: String, enum: ['available', 'borrowed'], default: 'available' },
    borrowedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    transactions:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Transaction"
    }],
    library:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Library"
    }
  });

  const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String, // hashed
    qrCode: String,
    memberId: { type: String, unique: true },
    library: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Library"
    },
    borrowedBooks:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Book"
    }],
    transactions:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Transaction"
    }] // base64 or image path
  });

const transactionSchema = new mongoose.Schema({
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    library: { type: mongoose.Schema.Types.ObjectId, ref: 'Library' },
    borrowDate: Date,
    returnDate: Date,
    status: { type: String, enum: ['borrowed', 'returned'], default: 'borrowed' },
    receipt: { type: mongoose.Schema.Types.ObjectId, ref: 'Receipt' }
});

const receiptSchema=new Schema({
    type:{type:String,enum:["borrow","return"],default:"borrow"},
    user:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
    book:{type:mongoose.Schema.Types.ObjectId,ref:"Book"},
    issueDate:Date,
    returnDate:Date,
    transaction:{type:mongoose.Schema.Types.ObjectId,ref:"Transaction"}
})

const librarianSchema=new Schema({
    name:String,
    email:{type:String,unique:true},
    password:String,
    qrCode:String,
    libraries:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Library"
    }]
})

const Librarian=mongoose.model("Librarian",librarianSchema)
const Library=mongoose.model("Library",librarySchema)
const Book=mongoose.model("Book",bookSchema)
const User=mongoose.model("User",userSchema)
const Transaction=mongoose.model("Transaction",transactionSchema)
const Receipt=mongoose.model("Receipt",receiptSchema)

module.exports={
    Librarian,
    Library,
    Book,
    User,
    Transaction,
    Receipt
}
