const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const db = new sqlite3.Database('./database.db');

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Create table
db.serialize(() => {
    db.run("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT, password TEXT)");
});

// Signup Route (Vulnerable - No validation)
app.post('/signup', (req, res) => {
    const { email, password } = req.body;

    db.run(`INSERT INTO users (email, password) VALUES ('${email}', '${password}')`, function(err) {
        if (err) return res.send("Error");
        res.send("User Registered Successfully");
    });
});

// Login Route (Vulnerable to SQL Injection)
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    db.get(`SELECT * FROM users WHERE email='${email}' AND password='${password}'`, (err, row) => {
        if (row) {
            res.send(`<h1>Welcome ${email}</h1>`);
        } else {
            res.send("Invalid credentials");
        }
    });
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});