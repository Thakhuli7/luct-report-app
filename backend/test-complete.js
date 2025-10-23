const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'luct_reporting_system'
});

db.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed: ' + err.message);
    return;
  }
  console.log('✅ Connected to database successfully!');
  
  // Test users table
  db.query('SELECT * FROM users', (err, results) => {
    if (err) {
      console.error('❌ Users table error: ' + err.message);
    } else {
      console.log('✅ Users table: Found', results.length, 'users');
      results.forEach(user => {
        console.log(`   - ${user.name} (${user.email}) - ${user.role}`);
      });
    }
    
    // Test login with sample user
    const testEmail = 'lecturer@luct.ac.ls';
    db.query('SELECT * FROM users WHERE email = ?', [testEmail], (err, results) => {
      if (err) {
        console.error('❌ Login query error: ' + err.message);
      } else if (results.length === 0) {
        console.error('❌ Test user not found');
      } else {
        console.log('✅ Login test successful for:', results[0].email);
      }
      
      db.end();
    });
  });
});