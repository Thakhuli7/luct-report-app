const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Database Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'luct_reporting_system'
});

// Connect to MySQL
db.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed: ' + err.stack);
    console.log('💡 Please make sure:');
    console.log('   1. XAMPP is running with MySQL started');
    console.log('   2. Database "luct_reporting_system" exists in phpMyAdmin');
    return;
  }
  console.log('✅ Connected to MySQL database');
});

// Initialize all database tables
const initializeDatabase = async () => {
  try {
    console.log('🔄 Creating database tables...');

    // Users table
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('student', 'lecturer', 'principal_lecturer', 'program_leader') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `;

    // Courses table (create this first)
    const createCoursesTable = `
      CREATE TABLE IF NOT EXISTS courses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        code VARCHAR(100) UNIQUE NOT NULL,
        program_leader_id INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (program_leader_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `;

    // Classes table
    const createClassesTable = `
      CREATE TABLE IF NOT EXISTS classes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        course_code VARCHAR(100) NOT NULL,
        schedule VARCHAR(255) NOT NULL,
        enrolled_students INT DEFAULT 0,
        room VARCHAR(100) NOT NULL,
        lecturer_id INT NULL,
        program_leader_id INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (lecturer_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (program_leader_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `;

    // Lectures table
    const createLecturesTable = `
      CREATE TABLE IF NOT EXISTS lectures (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        course VARCHAR(255) NOT NULL,
        lecturer VARCHAR(255) NOT NULL,
        date DATE NOT NULL,
        time TIME NOT NULL,
        duration VARCHAR(100) NOT NULL,
        room VARCHAR(100) NOT NULL,
        max_students INT NOT NULL,
        enrolled_students INT DEFAULT 0,
        created_by INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `;

    // Reports table
    const createReportsTable = `
      CREATE TABLE IF NOT EXISTS reports (
        id INT AUTO_INCREMENT PRIMARY KEY,
        faculty_name VARCHAR(255) NOT NULL,
        class_name VARCHAR(255) NOT NULL,
        week_of_reporting INT NOT NULL,
        date_of_lecture DATE NOT NULL,
        course_name VARCHAR(255) NOT NULL,
        course_code VARCHAR(100) NOT NULL,
        lecturer_name VARCHAR(255) NOT NULL,
        actual_students_present INT NOT NULL,
        total_registered_students INT NOT NULL,
        venue VARCHAR(255) NOT NULL,
        scheduled_lecture_time TIME NOT NULL,
        topic_taught TEXT NOT NULL,
        learning_outcomes TEXT NOT NULL,
        lecturer_recommendations TEXT,
        created_by INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `;

    // Ratings table
    const createRatingsTable = `
      CREATE TABLE IF NOT EXISTS ratings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        lecture_id INT NULL,
        student_id INT NULL,
        student_name VARCHAR(255),
        course_name VARCHAR(255),
        course_code VARCHAR(100),
        lecturer_name VARCHAR(255),
        rating_value INT CHECK (rating_value >= 1 AND rating_value <= 5),
        feedback TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (lecture_id) REFERENCES reports(id) ON DELETE SET NULL
      )
    `;

    // Monitoring table
    const createMonitoringTable = `
      CREATE TABLE IF NOT EXISTS monitoring (
        id INT AUTO_INCREMENT PRIMARY KEY,
        class_id INT NULL,
        attendance_rate DECIMAL(5,2),
        average_grade VARCHAR(10),
        active_students INT,
        assignments_due INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE SET NULL
      )
    `;

    // Execute all table creations in proper order
    await db.promise().execute(createUsersTable);
    console.log('✅ Users table created');
    
    await db.promise().execute(createCoursesTable);
    console.log('✅ Courses table created');
    
    await db.promise().execute(createClassesTable);
    console.log('✅ Classes table created');
    
    await db.promise().execute(createLecturesTable);
    console.log('✅ Lectures table created');
    
    await db.promise().execute(createReportsTable);
    console.log('✅ Reports table created');
    
    await db.promise().execute(createRatingsTable);
    console.log('✅ Ratings table created');
    
    await db.promise().execute(createMonitoringTable);
    console.log('✅ Monitoring table created');

    console.log('✅ All database tables initialized');

    // Insert demo users first and get their actual IDs
    console.log('🔄 Inserting demo users...');
    const demoUsers = [
      { name: 'Test Lecturer', email: 'lecturer@luct.ac.ls', password: '$2a$10$N9qo8uLOickgx2ZMRZoMye.JnT7C.SZBRhC5.8xR1U7QZGwQ90Pti', role: 'lecturer' },
      { name: 'Test Principal Lecturer', email: 'principal@luct.ac.ls', password: '$2a$10$N9qo8uLOickgx2ZMRZoMye.JnT7C.SZBRhC5.8xR1U7QZGwQ90Pti', role: 'principal_lecturer' },
      { name: 'Test Student', email: 'student@luct.ac.ls', password: '$2a$10$N9qo8uLOickgx2ZMRZoMye.JnT7C.SZBRhC5.8xR1U7QZGwQ90Pti', role: 'student' },
      { name: 'Test Program Leader', email: 'programleader@luct.ac.ls', password: '$2a$10$N9qo8uLOickgx2ZMRZoMye.JnT7C.SZBRhC5.8xR1U7QZGwQ90Pti', role: 'program_leader' }
    ];

    const userIds = {};

    for (const user of demoUsers) {
      const [existing] = await db.promise().execute('SELECT id FROM users WHERE email = ?', [user.email]);
      if (existing.length === 0) {
        const [result] = await db.promise().execute(
          'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
          [user.name, user.email, user.password, user.role]
        );
        userIds[user.email] = result.insertId;
        console.log(`✅ Demo user created: ${user.email} (ID: ${result.insertId})`);
      } else {
        userIds[user.email] = existing[0].id;
        console.log(`✅ Demo user exists: ${user.email} (ID: ${existing[0].id})`);
      }
    }

    // Insert demo courses
    console.log('🔄 Inserting demo courses...');
    const demoCourses = [
      { name: 'Web Design', code: 'BIWD2110', program_leader_id: userIds['programleader@luct.ac.ls'] },
      { name: 'Software Engineering', code: 'BSE2101', program_leader_id: userIds['programleader@luct.ac.ls'] }
    ];

    for (const course of demoCourses) {
      try {
        const [existing] = await db.promise().execute('SELECT id FROM courses WHERE code = ?', [course.code]);
        if (existing.length === 0) {
          await db.promise().execute(
            'INSERT INTO courses (name, code, program_leader_id) VALUES (?, ?, ?)',
            [course.name, course.code, course.program_leader_id]
          );
          console.log(`✅ Demo course created: ${course.name} (${course.code})`);
        } else {
          console.log(`✅ Demo course exists: ${course.name} (${course.code})`);
        }
      } catch (error) {
        console.error(`❌ Error inserting course ${course.name}:`, error.message);
      }
    }

    // Insert demo classes using actual user IDs
    console.log('🔄 Inserting demo classes...');
    const demoClasses = [
      { 
        name: 'Web Development', 
        course_code: 'WDV101', 
        schedule: 'Mon & Wed 10:00-12:00', 
        enrolled_students: 30, 
        room: 'Lab 2', 
        lecturer_id: userIds['lecturer@luct.ac.ls'] 
      },
      { 
        name: 'Database Systems', 
        course_code: 'DBS202', 
        schedule: 'Tue & Thu 14:00-16:00', 
        enrolled_students: 28, 
        room: 'Room 5', 
        lecturer_id: userIds['lecturer@luct.ac.ls'] 
      }
    ];

    for (const classItem of demoClasses) {
      try {
        const [existing] = await db.promise().execute('SELECT id FROM classes WHERE course_code = ?', [classItem.course_code]);
        if (existing.length === 0) {
          await db.promise().execute(
            'INSERT INTO classes (name, course_code, schedule, enrolled_students, room, lecturer_id) VALUES (?, ?, ?, ?, ?, ?)',
            [classItem.name, classItem.course_code, classItem.schedule, classItem.enrolled_students, classItem.room, classItem.lecturer_id]
          );
          console.log(`✅ Demo class created: ${classItem.name}`);
        } else {
          console.log(`✅ Demo class exists: ${classItem.name}`);
        }
      } catch (error) {
        console.error(`❌ Error inserting class ${classItem.name}:`, error.message);
      }
    }

    // Insert demo reports
    console.log('🔄 Inserting demo reports...');
    const demoReports = [
      {
        faculty_name: 'Faculty of ICT',
        class_name: 'SE Year 2',
        week_of_reporting: 6,
        date_of_lecture: '2025-10-14',
        course_name: 'Web Design',
        course_code: 'BIWD2110',
        lecturer_name: 'Test Lecturer',
        actual_students_present: 25,
        total_registered_students: 30,
        venue: 'Lab 101',
        scheduled_lecture_time: '10:00:00',
        topic_taught: 'React Components and State Management',
        learning_outcomes: 'Students learned how to create React components and manage state',
        lecturer_recommendations: 'More practice exercises needed for state management',
        created_by: userIds['lecturer@luct.ac.ls']
      }
    ];

    for (const report of demoReports) {
      try {
        const [existing] = await db.promise().execute(
          'SELECT id FROM reports WHERE course_code = ? AND date_of_lecture = ?', 
          [report.course_code, report.date_of_lecture]
        );
        if (existing.length === 0) {
          await db.promise().execute(
            `INSERT INTO reports (
              faculty_name, class_name, week_of_reporting, date_of_lecture, course_name,
              course_code, lecturer_name, actual_students_present, total_registered_students,
              venue, scheduled_lecture_time, topic_taught, learning_outcomes, lecturer_recommendations, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              report.faculty_name, report.class_name, report.week_of_reporting, report.date_of_lecture, report.course_name,
              report.course_code, report.lecturer_name, report.actual_students_present, report.total_registered_students,
              report.venue, report.scheduled_lecture_time, report.topic_taught, report.learning_outcomes, report.lecturer_recommendations, report.created_by
            ]
          );
          console.log(`✅ Demo report created for: ${report.course_name}`);
        } else {
          console.log(`✅ Demo report exists for: ${report.course_name}`);
        }
      } catch (error) {
        console.error(`❌ Error inserting report for ${report.course_name}:`, error.message);
      }
    }

    // Insert demo lectures
    console.log('🔄 Inserting demo lectures...');
    const demoLectures = [
      {
        title: 'Advanced Web Development',
        course: 'Web Design',
        lecturer: 'Test Lecturer',
        date: '2025-10-25',
        time: '10:00:00',
        duration: '2 hours',
        room: 'Lab 1',
        max_students: 30,
        created_by: userIds['programleader@luct.ac.ls']
      },
      {
        title: 'Database Optimization',
        course: 'Software Engineering',
        lecturer: 'Test Lecturer',
        date: '2025-10-26',
        time: '14:00:00',
        duration: '1.5 hours',
        room: 'Room 3',
        max_students: 25,
        created_by: userIds['programleader@luct.ac.ls']
      }
    ];

    for (const lecture of demoLectures) {
      try {
        const [existing] = await db.promise().execute(
          'SELECT id FROM lectures WHERE title = ? AND date = ?', 
          [lecture.title, lecture.date]
        );
        if (existing.length === 0) {
          await db.promise().execute(
            'INSERT INTO lectures (title, course, lecturer, date, time, duration, room, max_students, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [lecture.title, lecture.course, lecture.lecturer, lecture.date, lecture.time, lecture.duration, lecture.room, lecture.max_students, lecture.created_by]
          );
          console.log(`✅ Demo lecture created: ${lecture.title}`);
        } else {
          console.log(`✅ Demo lecture exists: ${lecture.title}`);
        }
      } catch (error) {
        console.error(`❌ Error inserting lecture ${lecture.title}:`, error.message);
      }
    }

    console.log('🎉 Database initialization completed successfully!');

  } catch (error) {
    console.error('❌ Error initializing database:', error);
  }
};

// Call initialize function
initializeDatabase();

// ==================== AUTH ROUTES ====================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    const [existingUsers] = await db.promise().execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.promise().execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );
    
    const token = jwt.sign(
      { id: result.insertId, role },
      process.env.JWT_SECRET || 'luct_reporting_system_secret_key_2025',
      { expiresIn: '1d' }
    );
    
    res.json({ token, user: { id: result.insertId, name, email, role } });
    console.log(`✅ New user registered: ${name} (${email}) as ${role}`);
    
  } catch (error) {
    console.error('❌ Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const [users] = await db.promise().execute('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    const isDemoAccount = password === 'password' && 
      ['lecturer@luct.ac.ls', 'principal@luct.ac.ls', 'student@luct.ac.ls', 'programleader@luct.ac.ls'].includes(email);
    
    if (!isMatch && !isDemoAccount) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'luct_reporting_system_secret_key_2025',
      { expiresIn: '1d' }
    );
    
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// ==================== CLASSES ROUTES ====================
app.get('/api/classes', async (req, res) => {
  try {
    const [classes] = await db.promise().execute(`
      SELECT c.*, u.name as lecturer_name 
      FROM classes c 
      LEFT JOIN users u ON c.lecturer_id = u.id 
      ORDER BY c.name
    `);
    res.json(classes);
  } catch (error) {
    console.error('❌ Error fetching classes:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/classes', async (req, res) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'luct_reporting_system_secret_key_2025');
    const { name, course_code, schedule, enrolled_students, room, lecturer_id } = req.body;

    const [result] = await db.promise().execute(
      'INSERT INTO classes (name, course_code, schedule, enrolled_students, room, lecturer_id, program_leader_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, course_code, schedule, enrolled_students || 0, room, lecturer_id, decoded.id]
    );

    res.json({ message: 'Class created successfully', id: result.insertId });
    console.log(`✅ New class created: ${name} (${course_code})`);
  } catch (err) {
    console.error('❌ Error creating class:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== LECTURES ROUTES ====================
app.get('/api/lectures', async (req, res) => {
  try {
    const [lectures] = await db.promise().execute('SELECT * FROM lectures ORDER BY date DESC, time DESC');
    res.json(lectures);
  } catch (error) {
    console.error('❌ Error fetching lectures:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/lectures', async (req, res) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'luct_reporting_system_secret_key_2025');
    const { title, course, lecturer, date, time, duration, room, max_students } = req.body;

    const [result] = await db.promise().execute(
      'INSERT INTO lectures (title, course, lecturer, date, time, duration, room, max_students, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [title, course, lecturer, date, time, duration, room, max_students, decoded.id]
    );

    res.json({ message: 'Lecture created successfully', id: result.insertId });
    console.log(`✅ New lecture created: ${title} by ${lecturer}`);
  } catch (err) {
    console.error('❌ Error creating lecture:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/lectures/:id', async (req, res) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token' });
  
  try {
    const { id } = req.params;
    const { title, course, lecturer, date, time, duration, room, max_students } = req.body;

    await db.promise().execute(
      'UPDATE lectures SET title=?, course=?, lecturer=?, date=?, time=?, duration=?, room=?, max_students=? WHERE id=?',
      [title, course, lecturer, date, time, duration, room, max_students, id]
    );

    res.json({ message: 'Lecture updated successfully' });
  } catch (err) {
    console.error('❌ Error updating lecture:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/lectures/:id', async (req, res) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token' });
  
  try {
    const { id } = req.params;
    await db.promise().execute('DELETE FROM lectures WHERE id = ?', [id]);
    res.json({ message: 'Lecture deleted successfully' });
  } catch (err) {
    console.error('❌ Error deleting lecture:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== REPORTS ROUTES ====================
app.get('/api/reports', async (req, res) => {
  try {
    const [reports] = await db.promise().execute('SELECT * FROM reports ORDER BY created_at DESC');
    res.json(reports);
  } catch (error) {
    console.error('❌ Error fetching reports:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/reports', async (req, res) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'luct_reporting_system_secret_key_2025');
    const reportData = req.body;

    const [result] = await db.promise().execute(
      `INSERT INTO reports (
        faculty_name, class_name, week_of_reporting, date_of_lecture, course_name,
        course_code, lecturer_name, actual_students_present, total_registered_students,
        venue, scheduled_lecture_time, topic_taught, learning_outcomes, lecturer_recommendations, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [...Object.values(reportData), decoded.id]
    );

    res.json({ message: 'Report created successfully', id: result.insertId });
    console.log(`✅ New report created by user ${decoded.id}`);
  } catch (err) {
    console.error('❌ Error creating report:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== COURSES ROUTES ====================
app.get('/api/courses', async (req, res) => {
  try {
    const [courses] = await db.promise().execute('SELECT * FROM courses ORDER BY name');
    res.json(courses);
  } catch (error) {
    console.error('❌ Error fetching courses:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/courses', async (req, res) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'luct_reporting_system_secret_key_2025');
    const { name, code } = req.body;

    const [result] = await db.promise().execute(
      'INSERT INTO courses (name, code, program_leader_id) VALUES (?, ?, ?)',
      [name, code, decoded.id]
    );
    
    res.json({ message: 'Course created successfully', id: result.insertId });
    console.log(`✅ New course created: ${name} (${code})`);
  } catch (error) {
    console.error('❌ Error creating course:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== RATINGS ROUTES ====================
app.get('/api/ratings', async (req, res) => {
  try {
    const [ratings] = await db.promise().execute('SELECT * FROM ratings ORDER BY created_at DESC');
    res.json(ratings);
  } catch (error) {
    console.error('❌ Error fetching ratings:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/ratings', async (req, res) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'luct_reporting_system_secret_key_2025');
    const { lecture_id, rating_value, feedback } = req.body;
    
    const [users] = await db.promise().execute('SELECT name FROM users WHERE id = ?', [decoded.id]);
    const studentName = users[0]?.name;
    
    const [lectures] = await db.promise().execute(
      'SELECT course_name, course_code, lecturer_name FROM reports WHERE id = ?',
      [lecture_id]
    );
    
    if (lectures.length === 0) {
      return res.status(404).json({ message: 'Lecture not found' });
    }
    
    const lecture = lectures[0];
    const [result] = await db.promise().execute(
      `INSERT INTO ratings (lecture_id, student_id, student_name, course_name, course_code, lecturer_name, rating_value, feedback) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [lecture_id, decoded.id, studentName, lecture.course_name, lecture.course_code, lecture.lecturer_name, rating_value, feedback]
    );
    
    res.json({ message: 'Rating submitted successfully', id: result.insertId });
    console.log(`✅ New rating submitted by ${studentName}`);
  } catch (err) {
    console.error('❌ Error creating rating:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== USERS ROUTES ====================
app.get('/api/users', async (req, res) => {
  try {
    const [users] = await db.promise().execute('SELECT id, name, email, role, created_at FROM users ORDER BY name');
    res.json(users);
  } catch (error) {
    console.error('❌ Error fetching users:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== MONITORING ROUTES ====================
app.get('/api/monitoring', async (req, res) => {
  try {
    const [monitoring] = await db.promise().execute('SELECT * FROM monitoring ORDER BY created_at DESC');
    res.json(monitoring);
  } catch (error) {
    console.error('❌ Error fetching monitoring data:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Test route
app.get('/', (req, res) => {
  res.json({ 
    message: 'LUCT Reporting System API is running!',
    status: 'Using MySQL Database with XAMPP - All Data Persistent',
    endpoints: {
      auth: '/api/auth',
      classes: '/api/classes',
      lectures: '/api/lectures',
      reports: '/api/reports',
      courses: '/api/courses',
      users: '/api/users',
      ratings: '/api/ratings',
      monitoring: '/api/monitoring'
    },
    demo_credentials: {
      lecturer: 'lecturer@luct.ac.ls / password',
      principal_lecturer: 'principal@luct.ac.ls / password',
      student: 'student@luct.ac.ls / password',
      program_leader: 'programleader@luct.ac.ls / password'
    }
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 LUCT Reporting System Backend`);
  console.log(`💾 Using MySQL Database with XAMPP - All Data Persistent`);
  console.log(`📍 http://localhost:${PORT}`);
  
  console.log('\n🔑 Demo Login Credentials:');
  console.log('   Lecturer: lecturer@luct.ac.ls / password');
  console.log('   Principal Lecturer: principal@luct.ac.ls / password');
  console.log('   Student: student@luct.ac.ls / password');
  console.log('   Program Leader: programleader@luct.ac.ls / password');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Please stop the other process or use a different port.`);
    process.exit(1);
  } else {
    throw err;
  }
});