const express = require('express');
const mysql = require('mysql2');
const app = express();
const port = 3000;

// Set EJS as the view engine
app.set('view engine', 'ejs');

// Middleware to parse form data (page 17)
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// MySQL connection (update credentials)
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'RP738964$',      // change to your MySQL password
    database: 'c237_studentlistapp'
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err.message);
        return;
    }
    console.log('Connected to MySQL database');
});

// ========== ROUTES ==========

// GET / – Display all students (page 25)
app.get('/', (req, res) => {
    const sql = 'SELECT * FROM student';
    connection.query(sql, (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error retrieving students');
        }
        res.render('index', { students: results });
    });
});

// GET /addStudent – Display the add form (page 26)
app.get('/addStudent', (req, res) => {
    res.render('addStudent');
});

// POST /addStudent – Insert new student (page 24)
app.post('/addStudent', (req, res) => {
    const { name, dob, contact, image } = req.body;
    const sql = 'INSERT INTO student (name, dob, contact, image) VALUES (?, ?, ?, ?)';
    connection.query(sql, [name, dob, contact, image], (error, results) => {
        if (error) {
            console.error('Error adding student:', error);
            res.send('Error adding student');
        } else {
            res.redirect('/');   // redirect to homepage (page 27)
        }
    });
});

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});