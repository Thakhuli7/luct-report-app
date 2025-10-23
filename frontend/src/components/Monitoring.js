import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Alert, ProgressBar, Form } from 'react-bootstrap';
import axios from 'axios';

const Monitoring = () => {
  const [reports, setReports] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeRange, setTimeRange] = useState('all'); // all, week, month
  const [selectedMetric, setSelectedMetric] = useState('attendance'); // attendance, ratings, engagement

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const [reportsRes, ratingsRes, coursesRes] = await Promise.all([
        axios.get('http://localhost:5000/api/reports', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/ratings', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/courses', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setReports(reportsRes.data);
      setRatings(ratingsRes.data);
      setCourses(coursesRes.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch monitoring data');
      setLoading(false);
    }
  };

  const getStudentAttendanceRate = (lecture) => {
    if (!lecture.total_registered_students || lecture.total_registered_students === 0) return 0;
    return Math.round((lecture.actual_students_present / lecture.total_registered_students) * 100);
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return 'success';
    if (rating >= 3) return 'warning';
    return 'danger';
  };

  const getAttendanceColor = (percentage) => {
    if (percentage >= 80) return 'success';
    if (percentage >= 60) return 'warning';
    return 'danger';
  };

  const getPerformanceColor = (percentage) => {
    if (percentage >= 80) return 'success';
    if (percentage >= 60) return 'warning';
    return 'danger';
  };

  // Calculate overall statistics
  const calculateStats = () => {
    const totalLectures = reports.length;
    const totalRatings = ratings.length;
    const totalCourses = courses.length;

    const avgAttendance = reports.length > 0 
      ? Math.round(reports.reduce((sum, report) => sum + getStudentAttendanceRate(report), 0) / reports.length)
      : 0;

    const avgRating = ratings.length > 0
      ? (ratings.reduce((sum, rating) => sum + rating.rating, 0) / ratings.length).toFixed(1)
      : 0;

    const engagementRate = reports.length > 0
      ? Math.round((reports.filter(report => getStudentAttendanceRate(report) >= 70).length / reports.length) * 100)
      : 0;

    return {
      totalLectures,
      totalRatings,
      totalCourses,
      avgAttendance,
      avgRating,
      engagementRate
    };
  };

  // Get top performing courses
  const getTopCourses = () => {
    const coursePerformance = courses.map(course => {
      const courseLectures = reports.filter(report => report.course_code === course.code);
      const courseRatings = ratings.filter(rating => rating.course_code === course.code);
      
      const avgAttendance = courseLectures.length > 0
        ? Math.round(courseLectures.reduce((sum, lecture) => sum + getStudentAttendanceRate(lecture), 0) / courseLectures.length)
        : 0;

      const avgRating = courseRatings.length > 0
        ? (courseRatings.reduce((sum, rating) => sum + rating.rating, 0) / courseRatings.length).toFixed(1)
        : 0;

      return {
        ...course,
        lectureCount: courseLectures.length,
        ratingCount: courseRatings.length,
        avgAttendance,
        avgRating,
        performanceScore: Math.round((avgAttendance * 0.6) + (avgRating * 8)) // Weighted score
      };
    });

    return coursePerformance
      .filter(course => course.lectureCount > 0)
      .sort((a, b) => b.performanceScore - a.performanceScore)
      .slice(0, 5);
  };

  // Get lecturer performance
  const getLecturerPerformance = () => {
    const lecturerStats = {};
    
    reports.forEach(report => {
      if (!lecturerStats[report.lecturer_name]) {
        lecturerStats[report.lecturer_name] = {
          name: report.lecturer_name,
          lectures: 0,
          totalStudents: 0,
          attendanceRates: []
        };
      }
      lecturerStats[report.lecturer_name].lectures++;
      lecturerStats[report.lecturer_name].totalStudents += report.actual_students_present;
      lecturerStats[report.lecturer_name].attendanceRates.push(getStudentAttendanceRate(report));
    });

    // Add rating data
    ratings.forEach(rating => {
      if (lecturerStats[rating.lecturer_name]) {
        if (!lecturerStats[rating.lecturer_name].ratings) {
          lecturerStats[rating.lecturer_name].ratings = [];
        }
        lecturerStats[rating.lecturer_name].ratings.push(rating.rating);
      }
    });

    // Calculate averages and performance scores
    return Object.values(lecturerStats).map(lecturer => {
      const avgAttendance = lecturer.attendanceRates.length > 0
        ? Math.round(lecturer.attendanceRates.reduce((a, b) => a + b, 0) / lecturer.attendanceRates.length)
        : 0;

      const avgRating = lecturer.ratings && lecturer.ratings.length > 0
        ? (lecturer.ratings.reduce((a, b) => a + b, 0) / lecturer.ratings.length).toFixed(1)
        : 0;

      return {
        ...lecturer,
        avgAttendance,
        avgRating: parseFloat(avgRating),
        performanceScore: Math.round((avgAttendance * 0.6) + (avgRating * 8))
      };
    }).sort((a, b) => b.performanceScore - a.performanceScore);
  };

  // Get recent activity
  const getRecentActivity = () => {
    const allActivities = [
      ...reports.map(report => ({
        type: 'lecture',
        title: `${report.course_name} Lecture`,
        description: `Conducted by ${report.lecturer_name}`,
        date: new Date(report.created_at),
        metric: `${getStudentAttendanceRate(report)}% attendance`,
        color: getAttendanceColor(getStudentAttendanceRate(report))
      })),
      ...ratings.map(rating => ({
        type: 'rating',
        title: `${rating.course_name} Rated`,
        description: `Student feedback submitted`,
        date: new Date(rating.created_at),
        metric: `${rating.rating}/5 stars`,
        color: getRatingColor(rating.rating)
      }))
    ];

    return allActivities
      .sort((a, b) => b.date - a.date)
      .slice(0, 8);
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <h5 className="mt-3 text-primary">Loading Monitoring Dashboard...</h5>
        </div>
      </Container>
    );
  }

  const stats = calculateStats();
  const topCourses = getTopCourses();
  const lecturerPerformance = getLecturerPerformance();
  const recentActivity = getRecentActivity();

  return (
    <Container className="mt-4">
      {/* Header Section */}
      <Row className="mb-4">
        <Col>
          <div className="text-center">
            <h1 className="display-5 fw-bold text-primary mb-3">
              📊 Academic Monitoring Dashboard
            </h1>
            <p className="lead text-muted">
              Real-time insights into course performance, lecturer effectiveness, and student engagement
            </p>
          </div>
        </Col>
      </Row>

      {error && <Alert variant="danger" className="text-center">{error}</Alert>}

      {/* Controls */}
      <Row className="mb-4">
        <Col md={8}>
          <div className="d-flex gap-3">
            <Form.Select 
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="border-0 shadow-sm"
            >
              <option value="all">📅 All Time</option>
              <option value="week">📅 Last Week</option>
              <option value="month">📅 Last Month</option>
            </Form.Select>
            <Form.Select 
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="border-0 shadow-sm"
            >
              <option value="attendance">👥 Attendance Metrics</option>
              <option value="ratings">⭐ Rating Metrics</option>
              <option value="engagement">🎯 Engagement Metrics</option>
            </Form.Select>
          </div>
        </Col>
        <Col md={4} className="text-end">
          <Badge bg="outline-primary" text="primary" className="border fs-6 p-2">
            Last Updated: {new Date().toLocaleTimeString()}
          </Badge>
        </Col>
      </Row>

      {/* Key Metrics */}
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>📚</h2>
              <h3 className="mb-1 fw-bold">{stats.totalLectures}</h3>
              <small>Total Lectures</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>⭐</h2>
              <h3 className="mb-1 fw-bold">{stats.avgRating}</h3>
              <small>Avg Rating</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>👥</h2>
              <h3 className="mb-1 fw-bold">{stats.avgAttendance}%</h3>
              <small>Avg Attendance</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>🎯</h2>
              <h3 className="mb-1 fw-bold">{stats.engagementRate}%</h3>
              <small>Engagement Rate</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="g-4">
        {/* Top Performing Courses */}
        <Col md={6}>
          <Card className="border-0 shadow-lg h-100">
            <Card.Header className="bg-success text-white py-3">
              <h5 className="mb-0 fw-bold">
                🏆 Top Performing Courses
              </h5>
            </Card.Header>
            <Card.Body>
              {topCourses.length === 0 ? (
                <div className="text-center py-4">
                  <div className="text-muted mb-2" style={{ fontSize: '3rem' }}>📊</div>
                  <p className="text-muted">No course data available for analysis</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <Table hover className="align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Course</th>
                        <th>Performance</th>
                        <th>Attendance</th>
                        <th>Rating</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topCourses.map((course, index) => (
                        <tr key={course.id}>
                          <td>
                            <div>
                              <strong className="text-primary">{course.name}</strong>
                              <br />
                              <small className="text-muted">{course.code}</small>
                            </div>
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <Badge bg={index === 0 ? "warning" : "outline-secondary"} text={index === 0 ? "dark" : "secondary"}>
                                #{index + 1}
                              </Badge>
                              <ProgressBar 
                                now={course.performanceScore} 
                                variant={getPerformanceColor(course.performanceScore)}
                                style={{ width: '80px', height: '8px' }}
                                className="ms-2 rounded-pill"
                              />
                            </div>
                          </td>
                          <td>
                            <Badge bg={getAttendanceColor(course.avgAttendance)}>
                              {course.avgAttendance}%
                            </Badge>
                          </td>
                          <td>
                            <Badge bg={getRatingColor(course.avgRating)}>
                              {course.avgRating}/5
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Lecturer Performance */}
        <Col md={6}>
          <Card className="border-0 shadow-lg h-100">
            <Card.Header className="bg-warning text-dark py-3">
              <h5 className="mb-0 fw-bold">
                👨‍🏫 Lecturer Performance
              </h5>
            </Card.Header>
            <Card.Body>
              {lecturerPerformance.length === 0 ? (
                <div className="text-center py-4">
                  <div className="text-muted mb-2" style={{ fontSize: '3rem' }}>👨‍🏫</div>
                  <p className="text-muted">No lecturer performance data available</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <Table hover className="align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Lecturer</th>
                        <th>Lectures</th>
                        <th>Attendance</th>
                        <th>Rating</th>
                        <th>Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lecturerPerformance.slice(0, 5).map((lecturer, index) => (
                        <tr key={lecturer.name}>
                          <td>
                            <strong>{lecturer.name}</strong>
                          </td>
                          <td>
                            <Badge bg="outline-primary" text="primary" className="border">
                              {lecturer.lectures}
                            </Badge>
                          </td>
                          <td>
                            <Badge bg={getAttendanceColor(lecturer.avgAttendance)}>
                              {lecturer.avgAttendance}%
                            </Badge>
                          </td>
                          <td>
                            <Badge bg={getRatingColor(lecturer.avgRating)}>
                              {lecturer.avgRating}/5
                            </Badge>
                          </td>
                          <td>
                            <div className="fw-bold text-primary">
                              {lecturer.performanceScore}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Recent Activity */}
        <Col md={12}>
          <Card className="border-0 shadow-lg">
            <Card.Header className="bg-info text-white py-3">
              <h5 className="mb-0 fw-bold">
                🔄 Recent Activity
              </h5>
            </Card.Header>
            <Card.Body>
              {recentActivity.length === 0 ? (
                <div className="text-center py-4">
                  <div className="text-muted mb-2" style={{ fontSize: '3rem' }}>⏰</div>
                  <p className="text-muted">No recent activity to display</p>
                </div>
              ) : (
                <Row>
                  {recentActivity.map((activity, index) => (
                    <Col md={6} key={index} className="mb-3">
                      <Card className="border-0 bg-light h-100">
                        <Card.Body>
                          <div className="d-flex align-items-start">
                            <div className={`bg-${activity.color} text-white rounded-circle p-2 me-3`}>
                              {activity.type === 'lecture' ? '📚' : '⭐'}
                            </div>
                            <div className="flex-grow-1">
                              <h6 className="mb-1 fw-bold">{activity.title}</h6>
                              <p className="mb-1 text-muted small">{activity.description}</p>
                              <div className="d-flex justify-content-between align-items-center">
                                <small className="text-muted">
                                  {activity.date.toLocaleDateString()} at {activity.date.toLocaleTimeString()}
                                </small>
                                <Badge bg={activity.color} className="ms-2">
                                  {activity.metric}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* System Health */}
      <Row className="mt-4">
        <Col md={12}>
          <Card className="border-0 shadow-lg">
            <Card.Header className="bg-primary text-white py-3">
              <h5 className="mb-0 fw-bold">
                💻 System Health & Analytics
              </h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={3} className="text-center">
                  <div className="fw-bold text-success fs-4">🟢</div>
                  <div className="fw-bold text-success">Operational</div>
                  <small className="text-muted">System Status</small>
                </Col>
                <Col md={3} className="text-center">
                  <div className="fw-bold text-info fs-4">{stats.totalCourses}</div>
                  <div className="fw-bold text-info">Active Courses</div>
                  <small className="text-muted">Total Courses</small>
                </Col>
                <Col md={3} className="text-center">
                  <div className="fw-bold text-warning fs-4">{stats.totalRatings}</div>
                  <div className="fw-bold text-warning">Ratings Collected</div>
                  <small className="text-muted">Student Feedback</small>
                </Col>
                <Col md={3} className="text-center">
                  <div className="fw-bold text-purple fs-4">
                    {Math.round((stats.totalRatings / Math.max(stats.totalLectures, 1)) * 100)}%
                  </div>
                  <div className="fw-bold text-purple">Feedback Rate</div>
                  <small className="text-muted">Rating Coverage</small>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Monitoring;