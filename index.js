const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const books = require('./books.js');


const app = express();

//Middleware 
app.use(bodyParser.json());
app.use(session({
    secret: "fingerprint_customer",
    resave: true,
    saveUninitialized: true
}));


let users = [];

//get all books
app.get("/books",(req,res)=>{
    res.json(books);

});

//get book by ISBN
app.get("/books/isbn/:isbn",(req,res)=>{
    const isbn = req.params.isbn;
    if (books[isbn]){
        res.status(200).json(books[isbn]);
    }

});

// Get books by Author

app.get("/books/author/:author",(req,res)=>{
    const author = req.params.author;
    let result = [];
    
    for (let isbn in books){
        if (books[isbn].author.toLowerCase() === author.toLowerCase()){
            result.push({isbn:isbn,...books[isbn]});


        }
        if (result.length > 0){
            res.status(200).json(result);
        }else{
            res.status(404).json({message:"No books found by this author"});
        }
    }
});


//Get books by title
app.get("/books/title/:title", (req, res) => {
    const title = req.params.title;
    let result = [];
    
    for (let isbn in books) {
        if (books[isbn].title.toLowerCase().includes(title.toLowerCase())) {
            result.push({ isbn: isbn, ...books[isbn] });
        }
    }

    if (result.length > 0) {
         res.status(200).json(result);
    } else {
         res.status(404).json({ message: "No books found with this title" });
    }
});
//  Get book reviews
app.get('/books/review/:isbn', (req, res) => {
    const isbn = req.params.isbn;
    if (books[isbn]) {
        res.json(books[isbn].reviews);
    } else {
        res.status(404).json({ message: "Book not found" });
    }
});


//Register new user
app.post("/register",(req,res)=>{
    const {userName,password} = req.body

    if(!userName || !password){
        res.status(404).json({ message: "Username and password required" });
    }

    const userExists = users.find(user => user.userename === userName);
    if (userExists){
        return res.status(400).json({ message: "User already exists" })
    }

    users.push({userename:userName,password:password});
    res.status(200).json({ message: "User registered successfully" });



});

//Login as registered user
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    const user = users.find(user => user.username === username && user.password === password);
    
    if (user) {
        req.session.username = username;
        res.json({ message: "Login successful" });
    } else {
        res.status(401).json({ message: "Invalid username or password" });
    }
});


const isAuthenticated = (req, res, next) => {
    if (req.session.username) {
        next();
    } else {
        res.status(401).json({ message: "Please login first" });
    }
};

//Add/Modify book review
app.put('/auth/review/:isbn', isAuthenticated, (req, res) => {
    const isbn = req.params.isbn;
    const { review } = req.body;
    const username = req.session.username;
    
    if (!books[isbn]) {
        return res.status(404).json({ message: "Book not found" });
    }
    
    books[isbn].reviews[username] = review;
    res.json({ message: "Review added/updated successfully" });
});

// Delete book review
app.delete("/auth/review/:isbn",isAuthenticated,(req,res)=>{
    const isbn = req.params.isbn;
    const username = req.session.username;
    if (!books[isbn]){
        return res.status(404).json({ message: "Book not found" });
    }

    if (books[isbn].reviews[username]){
        delete books[isbn].reviews[username]
        
        res.json({ message: "Review deleted successfully" });
    }else{
        res.status(404).json({ message: "Review not found" });
    }
});

// Task 10: Get all books using async callback
// ============================================
const getAllBooksCallback = (callback) => {
    setTimeout(() => {
        callback(null, books);
    }, 1000);
};

app.get('/books/async/callback', (req, res) => {
    getAllBooksCallback((err, data) => {
        if (err) {
            res.status(500).json({ message: "Error fetching books" });
        } else {
            res.json(data);
        }
    });
});

// ============================================
// Task 11: Search by ISBN using Promises
// ============================================
const getBookByISBNPromise = (isbn) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (books[isbn]) {
                resolve(books[isbn]);
            } else {
                reject("Book not found");
            }
        }, 1000);
    });
};

app.get('/books/promise/isbn/:isbn', (req, res) => {
    const isbn = req.params.isbn;
    getBookByISBNPromise(isbn)
        .then(book => res.json(book))
        .catch(err => res.status(404).json({ message: err }));
});

// ============================================
// Task 12: Search by Author using async/await
// ============================================
const getBooksByAuthorAsync = async (author) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            let result = [];
            for (let isbn in books) {
                if (books[isbn].author.toLowerCase() === author.toLowerCase()) {
                    result.push({ isbn: isbn, ...books[isbn] });
                }
            }
            resolve(result);
        }, 1000);
    });
};

app.get('/books/async/author/:author', async (req, res) => {
    const author = req.params.author;
    const result = await getBooksByAuthorAsync(author);
    
    if (result.length > 0) {
        res.json(result);
    } else {
        res.status(404).json({ message: "No books found" });
    }
});

// ============================================
// Task 13: Search by Title using async/await
// ============================================
const getBooksByTitleAsync = async (title) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            let result = [];
            for (let isbn in books) {
                if (books[isbn].title.toLowerCase().includes(title.toLowerCase())) {
                    result.push({ isbn: isbn, ...books[isbn] });
                }
            }
            resolve(result);
        }, 1000);
    });
};

app.get('/books/async/title/:title', async (req, res) => {
    const title = req.params.title;
    const result = await getBooksByTitleAsync(title);
    
    if (result.length > 0) {
        res.json(result);
    } else {
        res.status(404).json({ message: "No books found" });
    }
});





app.listen(300,()=>{
    console.log("i am lisit in  http://localhost:300")
})