import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Alert, ProgressBar, Form, Button } from 'react-bootstrap';
import axios from 'axios';

const Classes = () => {
  const [classes, setClasses] = useState([]);
  const [lectures, setLectures] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedClass, setSelectedClass] = useState(null);
  const [view, setView] = useState('overview'); // overview, attendance, performance

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const [reportsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/reports', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setLectures(reportsRes.data);
      
      // Generate class data from lectures
      const classData = generateClassData(reportsRes.data);
      setClasses(classData);
      
      // Generate mock student data
      const studentData = generateStudentData(classData);
      setStudents(studentData);
      
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch class data');
      setLoading(false);
    }
  };

  const generateClassData = (lectures) => {
    const classMap = {};
    
    lectures.forEach(lecture => {
      if (!classMap[lecture.class_name]) {
        classMap[lecture.class_name] = {
          name: lecture.class_name,
          faculty: lecture.faculty_name,
          totalLectures: 0,
          totalStudents: lecture.total_registered_students,
          attendanceRates: [],
          courses: new Set(),
          lecturers: new Set()
        };
      }
      
      const classInfo = classMap[lecture.class_name];
      classInfo.totalLectures++;
      classInfo.attendanceRates.push(Math.round((lecture.actual_students_present / lecture.total_registered_students) * 100));
      classInfo.courses.add(lecture.course_name);
      classInfo.lecturers.add(lecture.lecturer_name);
    });

    // Convert to array and calculate averages
    return Object.values(classMap).map(classInfo => ({
      ...classInfo,
      courses: Array.from(classInfo.courses),
      lecturers: Array.from(classInfo.lecturers),
      avgAttendance: classInfo.attendanceRates.length > 0 
        ? Math.round(classInfo.attendanceRates.reduce((a, b) => a + b, 0) / classInfo.attendanceRates.length)
        : 0,
      performance: classInfo.attendanceRates.length > 0
        ? Math.round((classInfo.attendanceRates.filter(rate => rate >= 70).length / classInfo.attendanceRates.length) * 100)
        : 0
    }));
  };

  const generateStudentData = (classData) => {
    const students = [];
    const names = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank', 'Grace', 'Henry', 'Ivy', 'Jack'];
    const surnames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
    
    classData.forEach(classInfo => {
      for (let i = 0; i < classInfo.totalStudents; i++) {
        const firstName = names[Math.floor(Math.random() * names.length)];
        const lastName = surnames[Math.floor(Math.random() * surnames.length)];
        const attendanceRate = Math.floor(Math.random() * 30) + 70; // 70-100%
        
        students.push({
          id: `${classInfo.name}-${i}`,
          name: `${firstName} ${lastName}`,
          className: classInfo.name,
          studentId: `STU${1000 + i}`,
          attendanceRate: attendanceRate,
          performance: Math.floor(Math.random() * 20) + 80, // 80-100%
          status: attendanceRate >= 85 ? 'Excellent' : attendanceRate >= 70 ? 'Good' : 'Needs Improvement'
        });
      }
    });
    
    return students;
  };

  const getAttendanceColor = (percentage) => {
    if (percentage >= 85) return 'success';
    if (percentage >= 70) return 'warning';
    return 'danger';
  };

  const getPerformanceColor = (percentage) => {
    if (percentage >= 90) return 'success';
    if (percentage >= 75) return 'warning';
    return 'danger';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Excellent': return 'success';
      case 'Good': return 'warning';
      case 'Needs Improvement': return 'danger';
      default: return 'secondary';
    }
  };

  const getClassStudents = (className) => {
    return students.filter(student => student.className === className);
  };

  const getClassLectures = (className) => {
    return lectures.filter(lecture => lecture.class_name === className);
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <h5 className="mt-3 text-primary">Loading Class Management...</h5>
        </div>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      {/* Header Section */}
      <Row className="mb-4">
        <Col>
          <div className="text-center">
            <h1 className="display-5 fw-bold text-primary mb-3">
              🏫 Class Management System
            </h1>
            <p className="lead text-muted">
              Comprehensive oversight of class performance, student attendance, and academic progress
            </p>
          </div>
        </Col>
      </Row>

      {error && <Alert variant="danger" className="text-center">{error}</Alert>}

      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>🏫</h2>
              <h3 className="mb-1 fw-bold">{classes.length}</h3>
              <small>Total Classes</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>👥</h2>
              <h3 className="mb-1 fw-bold">
                {classes.reduce((sum, cls) => sum + cls.totalStudents, 0)}
              </h3>
              <small>Total Students</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>📚</h2>
              <h3 className="mb-1 fw-bold">
                {classes.reduce((sum, cls) => sum + cls.totalLectures, 0)}
              </h3>
              <small>Total Lectures</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>📊</h2>
              <h3 className="mb-1 fw-bold">
                {classes.length > 0 
                  ? Math.round(classes.reduce((sum, cls) => sum + cls.avgAttendance, 0) / classes.length)
                  : 0}%
              </h3>
              <small>Avg Attendance</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* View Controls */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Body className="py-3">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="mb-0 fw-bold">View Options</h6>
                </div>
                <div className="d-flex gap-2">
                  <Button
                    variant={view === 'overview' ? 'primary' : 'outline-primary'}
                    onClick={() => setView('overview')}
                    className="px-4"
                  >
                    📋 Overview
                  </Button>
                  <Button
                    variant={view === 'attendance' ? 'primary' : 'outline-primary'}
                    onClick={() => setView('attendance')}
                    className="px-4"
                  >
                    👥 Attendance
                  </Button>
                  <Button
                    variant={view === 'performance' ? 'primary' : 'outline-primary'}
                    onClick={() => setView('performance')}
                    className="px-4"
                  >
                    📈 Performance
                  </Button>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="g-4">
        {/* Classes List */}
        <Col md={4}>
          <Card className="border-0 shadow-lg h-100">
            <Card.Header className="bg-primary text-white py-3">
              <h5 className="mb-0 fw-bold">
                🏫 Class Directory
              </h5>
            </Card.Header>
            <Card.Body style={{ maxHeight: '600px', overflowY: 'auto' }} className="p-0">
              {classes.length === 0 ? (
                <div className="text-center py-5">
                  <div className="text-muted mb-2" style={{ fontSize: '3rem' }}>🏫</div>
                  <p className="text-muted">No class data available</p>
                </div>
              ) : (
                classes.map(cls => (
                  <Card 
                    key={cls.name}
                    className={`border-0 m-3 rounded-3 ${selectedClass?.name === cls.name ? 'border-primary border-3' : 'hover-shadow'}`}
                    onClick={() => setSelectedClass(cls)}
                    style={{ 
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      background: selectedClass?.name === cls.name ? '#f8f9ff' : 'white'
                    }}
                  >
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h6 className="fw-bold text-primary mb-1">{cls.name}</h6>
                        <Badge 
                          bg={selectedClass?.name === cls.name ? "primary" : "outline-primary"} 
                          text={selectedClass?.name === cls.name ? "white" : "primary"}
                          className="border"
                        >
                          {cls.totalStudents} Students
                        </Badge>
                      </div>
                      
                      <div className="mb-2">
                        <small className="text-muted d-block">
                          <strong>🏛️ Faculty:</strong> {cls.faculty}
                        </small>
                        <small className="text-muted d-block">
                          <strong>📚 Courses:</strong> {cls.courses.length}
                        </small>
                        <small className="text-muted d-block">
                          <strong>👨‍🏫 Lecturers:</strong> {cls.lecturers.length}
                        </small>
                      </div>

                      <div className="mb-2">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <small className="text-muted">Attendance Rate</small>
                          <small className={`fw-bold text-${getAttendanceColor(cls.avgAttendance)}`}>
                            {cls.avgAttendance}%
                          </small>
                        </div>
                        <ProgressBar 
                          now={cls.avgAttendance} 
                          variant={getAttendanceColor(cls.avgAttendance)}
                          style={{ height: '6px' }}
                          className="rounded-pill"
                        />
                      </div>

                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          📅 {cls.totalLectures} Lectures
                        </small>
                        <Badge bg={getPerformanceColor(cls.performance)}>
                          {cls.performance}% Performance
                        </Badge>
                      </div>
                    </Card.Body>
                  </Card>
                ))
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Class Details */}
        <Col md={8}>
          {selectedClass ? (
            <Card className="border-0 shadow-lg h-100">
              <Card.Header className="bg-success text-white py-3">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="mb-0 fw-bold">
                      🎯 {selectedClass.name} - Class Details
                    </h5>
                    <small className="opacity-75">{selectedClass.faculty}</small>
                  </div>
                  <Badge bg="light" text="dark" className="fs-6">
                    {selectedClass.totalStudents} Students
                  </Badge>
                </div>
              </Card.Header>
              <Card.Body>
                {/* Overview View */}
                {view === 'overview' && (
                  <div>
                    <Row className="mb-4">
                      <Col md={6}>
                        <Card className="border-0 bg-light h-100">
                          <Card.Body className="text-center">
                            <h2 className="text-primary">📚</h2>
                            <h4 className="fw-bold text-primary">{selectedClass.courses.length}</h4>
                            <p className="text-muted mb-0">Courses Offered</p>
                          </Card.Body>
                        </Card>
                      </Col>
                      <Col md={6}>
                        <Card className="border-0 bg-light h-100">
                          <Card.Body className="text-center">
                            <h2 className="text-success">👨‍🏫</h2>
                            <h4 className="fw-bold text-success">{selectedClass.lecturers.length}</h4>
                            <p className="text-muted mb-0">Teaching Staff</p>
                          </Card.Body>
                        </Card>
                      </Col>
                    </Row>

                    <h6 className="fw-bold mb-3">📋 Course Information</h6>
                    <Row>
                      {selectedClass.courses.map((course, index) => (
                        <Col md={6} key={index} className="mb-2">
                          <Badge bg="outline-primary" text="primary" className="border p-2 w-100">
                            {course}
                          </Badge>
                        </Col>
                      ))}
                    </Row>

                    <h6 className="fw-bold mt-4 mb-3">👨‍🏫 Teaching Staff</h6>
                    <Row>
                      {selectedClass.lecturers.map((lecturer, index) => (
                        <Col md={6} key={index} className="mb-2">
                          <Badge bg="outline-success" text="success" className="border p-2 w-100">
                            {lecturer}
                          </Badge>
                        </Col>
                      ))}
                    </Row>
                  </div>
                )}

                {/* Attendance View */}
                {view === 'attendance' && (
                  <div>
                    <div className="table-responsive">
                      <Table hover className="align-middle">
                        <thead className="table-dark">
                          <tr>
                            <th>Student ID</th>
                            <th>Student Name</th>
                            <th>Attendance Rate</th>
                            <th>Status</th>
                            <th>Progress</th>
                          </tr>
                        </thead>
                        <tbody>
                          {getClassStudents(selectedClass.name).map(student => (
                            <tr key={student.id}>
                              <td>
                                <strong>{student.studentId}</strong>
                              </td>
                              <td>
                                <div className="fw-semibold">{student.name}</div>
                              </td>
                              <td>
                                <div className="d-flex align-items-center">
                                  <ProgressBar 
                                    now={student.attendanceRate} 
                                    variant={getAttendanceColor(student.attendanceRate)}
                                    style={{ width: '80px', height: '8px' }}
                                    className="me-2 rounded-pill"
                                  />
                                  <small className={`fw-bold text-${getAttendanceColor(student.attendanceRate)}`}>
                                    {student.attendanceRate}%
                                  </small>
                                </div>
                              </td>
                              <td>
                                <Badge bg={getStatusColor(student.status)}>
                                  {student.status}
                                </Badge>
                              </td>
                              <td>
                                <Badge bg={getPerformanceColor(student.performance)}>
                                  {student.performance}%
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  </div>
                )}

                {/* Performance View */}
                {view === 'performance' && (
                  <div>
                    <div className="table-responsive">
                      <Table hover className="align-middle">
                        <thead className="table-dark">
                          <tr>
                            <th>Course</th>
                            <th>Lecturer</th>
                            <th>Date</th>
                            <th>Attendance</th>
                            <th>Students</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {getClassLectures(selectedClass.name).map(lecture => {
                            const attendanceRate = Math.round((lecture.actual_students_present / lecture.total_registered_students) * 100);
                            return (
                              <tr key={lecture.id}>
                                <td>
                                  <strong>{lecture.course_name}</strong>
                                  <br />
                                  <small className="text-muted">{lecture.course_code}</small>
                                </td>
                                <td>
                                  <div className="fw-semibold">{lecture.lecturer_name}</div>
                                </td>
                                <td>
                                  <small>
                                    {new Date(lecture.date_of_lecture).toLocaleDateString()}
                                    <br />
                                    <span className="text-muted">{lecture.scheduled_lecture_time}</span>
                                  </small>
                                </td>
                                <td>
                                  <div className="d-flex align-items-center">
                                    <ProgressBar 
                                      now={attendanceRate} 
                                      variant={getAttendanceColor(attendanceRate)}
                                      style={{ width: '60px', height: '6px' }}
                                      className="me-2 rounded-pill"
                                    />
                                    <small className={`text-${getAttendanceColor(attendanceRate)} fw-bold`}>
                                      {attendanceRate}%
                                    </small>
                                  </div>
                                </td>
                                <td>
                                  <Badge bg="outline-primary" text="primary" className="border">
                                    {lecture.actual_students_present}/{lecture.total_registered_students}
                                  </Badge>
                                </td>
                                <td>
                                  <Badge bg={getAttendanceColor(attendanceRate)}>
                                    {attendanceRate >= 85 ? 'Excellent' : attendanceRate >= 70 ? 'Good' : 'Needs Attention'}
                                  </Badge>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </Table>
                    </div>
                  </div>
                )}
              </Card.Body>
            </Card>
          ) : (
            <Card className="border-0 shadow-lg h-100">
              <Card.Body className="text-center d-flex flex-column justify-content-center py-5">
                <div className="text-muted mb-3" style={{ fontSize: '4rem' }}>🏫</div>
                <h4 className="text-muted mb-3">Select a Class</h4>
                <p className="text-muted">
                  Choose a class from the directory to view detailed information, 
                  student attendance, and performance metrics.
                </p>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Classes;