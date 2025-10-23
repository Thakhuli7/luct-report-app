import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Alert, ProgressBar } from 'react-bootstrap';
import axios from 'axios';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);

  useEffect(() => {
    fetchCourses();
    fetchLectures();
  }, []);

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/courses', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourses(res.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch courses: ' + (err.response?.data?.message || err.message));
      setLoading(false);
    }
  };

  const fetchLectures = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/reports', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLectures(res.data);
    } catch (err) {
      console.error('Failed to fetch lectures:', err);
    }
  };

  const getLecturesForCourse = (courseCode) => {
    return lectures.filter(lecture => lecture.course_code === courseCode);
  };

  const getStudentAttendanceRate = (lecture) => {
    if (!lecture.total_registered_students || lecture.total_registered_students === 0) return 0;
    return Math.round((lecture.actual_students_present / lecture.total_registered_students) * 100);
  };

  const getAttendanceColor = (percentage) => {
    if (percentage >= 80) return 'success';
    if (percentage >= 60) return 'warning';
    return 'danger';
  };

  const getAttendanceText = (percentage) => {
    if (percentage >= 80) return 'Excellent';
    if (percentage >= 60) return 'Good';
    if (percentage >= 40) return 'Fair';
    return 'Poor';
  };

  const calculateCourseStats = (courseCode) => {
    const courseLectures = getLecturesForCourse(courseCode);
    if (courseLectures.length === 0) return { totalLectures: 0, avgAttendance: 0, totalStudents: 0 };
    
    const totalStudents = courseLectures.reduce((sum, lecture) => sum + lecture.actual_students_present, 0);
    const avgAttendance = courseLectures.reduce((sum, lecture) => sum + getStudentAttendanceRate(lecture), 0) / courseLectures.length;
    
    return {
      totalLectures: courseLectures.length,
      avgAttendance: Math.round(avgAttendance),
      totalStudents: totalStudents
    };
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <h5 className="mt-3 text-primary">Loading Course Management...</h5>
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
              🎓 Academic Course Management
            </h1>
            <p className="lead text-muted">
              Monitor and analyze course performance, lecture schedules, and student engagement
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
              <h2>📚</h2>
              <h3 className="mb-1 fw-bold">{courses.length}</h3>
              <small>Total Courses</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>👨‍🏫</h2>
              <h3 className="mb-1 fw-bold">{lectures.length}</h3>
              <small>Total Lectures</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>📊</h2>
              <h3 className="mb-1 fw-bold">
                {courses.reduce((acc, course) => acc + getLecturesForCourse(course.code).length, 0)}
              </h3>
              <small>Course Lectures</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>🎯</h2>
              <h3 className="mb-1 fw-bold">
                {lectures.length > 0 
                  ? Math.round(lectures.reduce((acc, lecture) => acc + getStudentAttendanceRate(lecture), 0) / lectures.length)
                  : 0}%
              </h3>
              <small>Avg Attendance</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {courses.length === 0 ? (
        <Card className="border-0 shadow-lg">
          <Card.Body className="text-center py-5">
            <div className="text-muted mb-3" style={{ fontSize: '4rem' }}>📚</div>
            <h4 className="text-muted mb-3">No Courses Available</h4>
            <p className="text-muted">Course information will appear here once courses are added to the system.</p>
          </Card.Body>
        </Card>
      ) : (
        <Row className="mt-4">
          {/* Course Selection Panel */}
          <Col md={4}>
            <Card className="border-0 shadow-lg h-100">
              <Card.Header className="bg-primary text-white py-3">
                <h5 className="mb-0 fw-bold">
                  📋 Course Catalog
                </h5>
              </Card.Header>
              <Card.Body style={{ maxHeight: '600px', overflowY: 'auto' }} className="p-0">
                {courses.map(course => {
                  const stats = calculateCourseStats(course.code);
                  return (
                    <Card 
                      key={course.id} 
                      className={`border-0 m-3 rounded-3 ${selectedCourse?.id === course.id ? 'border-primary border-3' : 'hover-shadow'}`}
                      onClick={() => setSelectedCourse(course)}
                      style={{ 
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        background: selectedCourse?.id === course.id ? '#f8f9ff' : 'white'
                      }}
                    >
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h6 className="fw-bold text-primary mb-1">{course.name}</h6>
                          <Badge 
                            bg={selectedCourse?.id === course.id ? "primary" : "outline-primary"} 
                            text={selectedCourse?.id === course.id ? "white" : "primary"}
                            className="border"
                          >
                            {course.code}
                          </Badge>
                        </div>
                        
                        <div className="mb-2">
                          <small className="text-muted d-block">
                            <strong>📅 Lectures:</strong> {stats.totalLectures}
                          </small>
                          <small className="text-muted d-block">
                            <strong>👥 Total Students:</strong> {stats.totalStudents}
                          </small>
                        </div>

                        {stats.totalLectures > 0 && (
                          <div>
                            <div className="d-flex justify-content-between align-items-center mb-1">
                              <small className="text-muted">Attendance Rate</small>
                              <small className={`fw-bold text-${getAttendanceColor(stats.avgAttendance)}`}>
                                {stats.avgAttendance}%
                              </small>
                            </div>
                            <ProgressBar 
                              now={stats.avgAttendance} 
                              variant={getAttendanceColor(stats.avgAttendance)}
                              style={{ height: '6px' }}
                              className="rounded-pill"
                            />
                          </div>
                        )}
                      </Card.Body>
                    </Card>
                  );
                })}
              </Card.Body>
            </Card>
          </Col>

          {/* Course Details Panel */}
          <Col md={8}>
            {selectedCourse ? (
              <Card className="border-0 shadow-lg h-100">
                <Card.Header className="bg-success text-white py-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h5 className="mb-0 fw-bold">
                        🎯 {selectedCourse.name}
                      </h5>
                      <small className="opacity-75">Course Code: {selectedCourse.code}</small>
                    </div>
                    <Badge bg="light" text="dark" className="fs-6">
                      {getLecturesForCourse(selectedCourse.code).length} Lectures
                    </Badge>
                  </div>
                </Card.Header>
                <Card.Body>
                  {getLecturesForCourse(selectedCourse.code).length === 0 ? (
                    <div className="text-center py-5">
                      <div className="text-muted mb-3" style={{ fontSize: '4rem' }}>📝</div>
                      <h5 className="text-muted mb-3">No Lectures Scheduled</h5>
                      <p className="text-muted">No lectures have been scheduled for this course yet.</p>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <Table hover className="align-middle">
                        <thead className="table-dark">
                          <tr>
                            <th>📅 Date</th>
                            <th>👨‍🏫 Lecturer</th>
                            <th>🏫 Class</th>
                            <th>👥 Attendance</th>
                            <th>📆 Week</th>
                            <th>📍 Venue</th>
                            <th>📊 Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {getLecturesForCourse(selectedCourse.code).map(lecture => {
                            const attendanceRate = getStudentAttendanceRate(lecture);
                            return (
                              <tr key={lecture.id} className="align-middle">
                                <td>
                                  <div>
                                    <strong>{new Date(lecture.date_of_lecture).toLocaleDateString()}</strong>
                                    <br />
                                    <small className="text-muted">{lecture.scheduled_lecture_time}</small>
                                  </div>
                                </td>
                                <td>
                                  <div className="fw-semibold">{lecture.lecturer_name}</div>
                                </td>
                                <td>
                                  <Badge bg="outline-secondary" text="dark" className="border">
                                    {lecture.class_name}
                                  </Badge>
                                </td>
                                <td>
                                  <div>
                                    <div className="fw-bold">
                                      {lecture.actual_students_present}/{lecture.total_registered_students}
                                    </div>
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
                                  </div>
                                </td>
                                <td>
                                  <Badge bg="primary" className="fs-7">
                                    Week {lecture.week_of_reporting}
                                  </Badge>
                                </td>
                                <td>
                                  <small className="text-muted">{lecture.venue}</small>
                                </td>
                                <td>
                                  <Badge 
                                    bg={getAttendanceColor(attendanceRate)} 
                                    className="fs-7"
                                  >
                                    {getAttendanceText(attendanceRate)}
                                  </Badge>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </Table>
                    </div>
                  )}
                  
                  {/* Course Summary */}
                  {getLecturesForCourse(selectedCourse.code).length > 0 && (
                    <Card className="mt-4 border-0 bg-light">
                      <Card.Body>
                        <h6 className="fw-bold mb-3">📈 Course Performance Summary</h6>
                        <Row>
                          <Col md={4} className="text-center">
                            <div className="fw-bold text-primary fs-4">
                              {getLecturesForCourse(selectedCourse.code).length}
                            </div>
                            <small className="text-muted">Total Lectures</small>
                          </Col>
                          <Col md={4} className="text-center">
                            <div className="fw-bold text-success fs-4">
                              {Math.round(getLecturesForCourse(selectedCourse.code).reduce((sum, lecture) => 
                                sum + getStudentAttendanceRate(lecture), 0) / getLecturesForCourse(selectedCourse.code).length)}%
                            </div>
                            <small className="text-muted">Average Attendance</small>
                          </Col>
                          <Col md={4} className="text-center">
                            <div className="fw-bold text-info fs-4">
                              {getLecturesForCourse(selectedCourse.code).reduce((sum, lecture) => 
                                sum + lecture.actual_students_present, 0)}
                            </div>
                            <small className="text-muted">Total Students</small>
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  )}
                </Card.Body>
              </Card>
            ) : (
              <Card className="border-0 shadow-lg h-100">
                <Card.Body className="text-center d-flex flex-column justify-content-center py-5">
                  <div className="text-muted mb-3" style={{ fontSize: '4rem' }}>🎓</div>
                  <h4 className="text-muted mb-3">Select a Course</h4>
                  <p className="text-muted">
                    Choose a course from the catalog to view detailed lecture information, 
                    attendance statistics, and performance metrics.
                  </p>
                </Card.Body>
              </Card>
            )}
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default Courses;