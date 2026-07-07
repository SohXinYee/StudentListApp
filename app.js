const express = require('express');
const mysql = require('mysql2');
const multer = require('multer');
const path = require('path');
const app = express();
const port = 3000;

// Set EJS as view engine
app.set('view engine', 'ejs');

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static files from 'public'
app.use(express.static('public'));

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

// ========== MULTER CONFIGURATION ==========
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/images/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// ========== ROUTES ==========

// GET / – Display all students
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

// GET /student/:id – Display single student (optional)
app.get('/student/:id', (req, res) => {
    const studentId = req.params.id;
    const sql = 'SELECT * FROM student WHERE studentid = ?';
    connection.query(sql, [studentId], (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error retrieving student');
        }
        if (results.length === 0) return res.send('Student not found');
        res.render('student', { student: results[0] });
    });
});

// GET /addStudent – Show add form
app.get('/addStudent', (req, res) => {
    res.render('addStudent');
});

// POST /addStudent – Insert new student with image upload
app.post('/addStudent', upload.single('image'), (req, res) => {
    const { name, dob, contact } = req.body;
    const image = req.file ? req.file.filename : null;
    if (!image) {
        return res.send('Image is required');
    }
    const sql = 'INSERT INTO student (name, dob, contact, image) VALUES (?, ?, ?, ?)';
    connection.query(sql, [name, dob, contact, image], (error, results) => {
        if (error) {
            console.error('Error adding student:', error);
            res.send('Error adding student');
        } else {
            res.redirect('/');
        }
    });
});

// GET /editStudent/:id – Show edit form with current data
app.get('/editStudent/:id', (req, res) => {
    const studentId = req.params.id;
    const sql = 'SELECT * FROM student WHERE studentid = ?';
    connection.query(sql, [studentId], (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error retrieving student by ID');
        }
        if (results.length > 0) {
            const student = results[0];
            // Format dob for the date input (YYYY-MM-DD)
            const formattedDob = student.dob ? student.dob.toISOString().split('T')[0] : '';
            res.render('editStudent', { student: student, formattedDob: formattedDob });
        } else {
            res.send('Student not found');
        }
    });
});

// POST /editStudent/:id – Update student (optional new image)
app.post('/editStudent/:id', upload.single('image'), (req, res) => {
    const studentId = req.params.id;
    const { name, dob, contact } = req.body;
    let image = req.body.existingImage; // hidden field
    if (req.file) {
        image = req.file.filename;
    }
    const sql = 'UPDATE student SET name = ?, dob = ?, contact = ?, image = ? WHERE studentid = ?';
    connection.query(sql, [name, dob, contact, image, studentId], (error, results) => {
        if (error) {
            console.error('Error updating student:', error);
            res.send('Error updating student');
        } else {
            res.redirect('/');
        }
    });
});

// GET /deleteStudent/:id – Delete student
app.get('/deleteStudent/:id', (req, res) => {
    const studentId = req.params.id;
    const sql = 'DELETE FROM student WHERE studentid = ?';
    connection.query(sql, [studentId], (error, results) => {
        if (error) {
            console.error('Error deleting student:', error);
            res.send('Error deleting student');
        } else {
            res.redirect('/');
        }
    });
});

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});