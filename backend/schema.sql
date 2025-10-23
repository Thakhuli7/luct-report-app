CREATE DATABASE IF NOT EXISTS luct_reporting_system;
USE luct_reporting_system;

-- Users table
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('student', 'lecturer', 'principal_lecturer', 'program_leader') NOT NULL,
  faculty VARCHAR(255),
  student_id VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Courses table
CREATE TABLE courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_code VARCHAR(50) UNIQUE NOT NULL,
  course_name VARCHAR(255) NOT NULL,
  lecturer_id INT,
  program_leader_id INT,
  FOREIGN KEY (lecturer_id) REFERENCES users(id),
  FOREIGN KEY (program_leader_id) REFERENCES users(id)
);

-- Reports table
CREATE TABLE reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  faculty_name VARCHAR(255) NOT NULL,
  class_name VARCHAR(255) NOT NULL,
  week_of_reporting VARCHAR(50) NOT NULL,
  date_of_lecture DATE NOT NULL,
  course_name VARCHAR(255) NOT NULL,
  course_code VARCHAR(50) NOT NULL,
  lecturer_name VARCHAR(255) NOT NULL,
  actual_students_present INT NOT NULL,
  total_registered_students INT NOT NULL,
  venue VARCHAR(255) NOT NULL,
  scheduled_lecture_time VARCHAR(100) NOT NULL,
  topic_taught TEXT NOT NULL,
  learning_outcomes TEXT NOT NULL,
  lecturers_recommendations TEXT NOT NULL,
  lecturer_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (lecturer_id) REFERENCES users(id)
);

-- Feedback table
CREATE TABLE feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT,
  principal_lecturer_id INT,
  feedback_text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id),
  FOREIGN KEY (principal_lecturer_id) REFERENCES users(id)
);

-- Insert sample data
INSERT INTO users (name, email, password, role) VALUES 
('John Lecturer', 'lecturer@luct.ac.ls', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'lecturer'),
('Mary Principal', 'principal@luct.ac.ls', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'principal_lecturer'),
('David Program', 'program@luct.ac.ls', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'program_leader'),
('Student One', 'student@luct.ac.ls', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student');

-- Insert sample courses
INSERT INTO courses (course_code, course_name) VALUES 
('BIWD2110', 'Web Design'),
('BISD2101', 'Software Development'),
('BIMD2105', 'Database Systems');