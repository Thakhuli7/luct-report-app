const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'luct_reporting_system'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed: ' + err.message);
    return;
  }
  console.log('Connected to database.');

  // Check if users table exists and has data
  db.query('SELECT * FROM users', (err, results) => {
    if (err) {
      console.error('Error fetching users: ' + err.message);
    } else {
      console.log('Users table has', results.length, 'rows');
      results.forEach(user => {
        console.log(`User: ${user.name} (${user.email})`);
      });
    }
  });

  // Check other tables
  const tables = ['courses', 'reports', 'feedback'];
  tables.forEach(table => {
    db.query(`SELECT COUNT(*) as count FROM ${table}`, (err, results) => {
      if (err) {
        console.error(`Error checking table ${table}: ` + err.message);
      } else {
        console.log(`Table ${table} has ${results[0].count} rows`);
      }
    });
  });

  // Close connection after a short delay to allow queries to complete
  setTimeout(() => {
    db.end();
  }, 1000);
});