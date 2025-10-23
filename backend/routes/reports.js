const express = require('express');
const db = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// Create report
router.post('/', auth, (req, res) => {
  const {
    faculty_name, class_name, week_of_reporting, date_of_lecture,
    course_name, course_code, lecturer_name, actual_students_present,
    total_registered_students, venue, scheduled_lecture_time,
    topic_taught, learning_outcomes, lecturers_recommendations
  } = req.body;

  const query = `
    INSERT INTO reports SET ?
  `;

  const reportData = {
    faculty_name,
    class_name,
    week_of_reporting,
    date_of_lecture,
    course_name,
    course_code,
    lecturer_name,
    actual_students_present,
    total_registered_students,
    venue,
    scheduled_lecture_time,
    topic_taught,
    learning_outcomes,
    lecturers_recommendations,
    lecturer_id: req.user.id
  };

  db.query(query, reportData, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    res.json({ message: 'Report created successfully', id: results.insertId });
  });
});

// Get all reports (with role-based filtering)
router.get('/', auth, (req, res) => {
  let query = `
    SELECT r.*, u.name as lecturer_name 
    FROM reports r 
    LEFT JOIN users u ON r.lecturer_id = u.id
  `;
  
  const params = [];

  // Role-based filtering
  switch (req.user.role) {
    case 'lecturer':
      query += ' WHERE r.lecturer_id = ?';
      params.push(req.user.id);
      break;
    case 'principal_lecturer':
      // Can see reports from lecturers in their stream
      query += ' WHERE r.faculty_name LIKE ?';
      params.push('%ICT%');
      break;
    case 'program_leader':
      // Can see all reports
      break;
    case 'student':
      query += ' WHERE 1=1'; // Students can see all reports for monitoring
      break;
  }

  query += ' ORDER BY r.created_at DESC';

  db.query(query, params, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    res.json(results);
  });
});

// Search reports
router.get('/search', auth, (req, res) => {
  const { q } = req.query;
  let query = `
    SELECT r.*, u.name as lecturer_name 
    FROM reports r 
    LEFT JOIN users u ON r.lecturer_id = u.id
    WHERE (r.course_name LIKE ? OR r.course_code LIKE ? OR r.lecturer_name LIKE ? OR r.topic_taught LIKE ?)
  `;
  
  const searchTerm = `%${q}%`;
  const params = [searchTerm, searchTerm, searchTerm, searchTerm];

  // Add role-based filtering
  if (req.user.role === 'lecturer') {
    query += ' AND r.lecturer_id = ?';
    params.push(req.user.id);
  }

  db.query(query, params, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }
    res.json(results);
  });
});

module.exports = router;