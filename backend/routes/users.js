const express = require('express');
const db = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();


// Get all users (for program leader)
router.get('/', auth, (req, res) => {
  if (req.user.role !== 'program_leader') {
    return res.status(403).json({ message: 'Access denied' });
  }

  db.query('SELECT id, name, email, role, created_at FROM users', (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    res.json(results);
  });
});

module.exports = router;