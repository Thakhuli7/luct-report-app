const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, faculty, studentId } = req.body;
    // Check if user exists
    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
      if (err) {
        console.error('🔴 LOGIN DATABASE ERROR:', err);
        console.error('🔴 Error code:', err.code);
        console.error('🔴 Error message:', err.message);
        return res.status(500).json({ message: 'Database error: ' + err.code });
      }
      if (results.length > 0) {
        return res.status(400).json({ message: 'User already exists' });
      }
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      // Insert user with extra fields for students
      let insertQuery, insertParams;
      if (role === 'student') {
        insertQuery = 'INSERT INTO users (name, email, password, role, faculty, student_id) VALUES (?, ?, ?, ?, ?, ?)';
        insertParams = [name, email, hashedPassword, role, faculty || null, studentId || null];
      } else {
        insertQuery = 'INSERT INTO users (name, email, password, role, faculty) VALUES (?, ?, ?, ?, ?)';
        insertParams = [name, email, hashedPassword, role, faculty || null];
      }
      db.query(
        insertQuery,
        insertParams,
        (err, results) => {
          if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Database error' });
          }
          const token = jwt.sign(
            { id: results.insertId, role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
          );
          res.json({
            token,
            user: { id: results.insertId, name, email, role, faculty, studentId: role === 'student' ? studentId : undefined }
          });
        }
      );
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
      if (err) {
        console.error('🔴 LOGIN DATABASE ERROR:', err);
        console.error('🔴 Error code:', err.code);
        console.error('🔴 Error message:', err.message);
        return res.status(500).json({ message: 'Database error: ' + err.code });
      }
      if (results.length === 0 || !(await bcrypt.compare(password, results[0].password))) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }
      const user = results[0];
      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );
      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;