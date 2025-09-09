// const db = require('../database');

// const loginController = {
//   login: async (req, res) => {
//     const { email, password } = req.body;

//     if (!email || !password) {
//       return res.status(400).json({ success: false, message: 'Email and password are required.' });
//     }

//     // Determine which table to query
//     const isDriver = email.endsWith('@driver.com');
//     const table = isDriver ? 'drivers' : 'commuters';

//     const sql = `SELECT * FROM ${table} WHERE email = $1 AND password = $2`;

//     try {
//       const result = await db.query(sql, [email, password]);

//       if (result.rows.length > 0) {
//         res.json({ success: true, user: result.rows[0] });
//       } else {
//         res.json({ success: false, message: 'Invalid credentials' });
//       }
//     } catch (err) {
//       console.error('SQL Error:', err);
//       return res.status(500).json({ success: false, message: 'Internal server error' });
//     }
//   }
// };

// module.exports = loginController;

const db = require('../database');

const loginController = {
  login: async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    // Determine which table to query
    const isDriver = email.endsWith('@driver.com');
    const table = isDriver ? 'drivers' : 'commuters';

    // Check if email verification is required for this table
    const hasVerification = table === 'commuters'; // Only commuters need verification

    let sql;
    if (hasVerification) {
      sql = `SELECT * FROM ${table} WHERE email = $1 AND password = $2`;
    } else {
      sql = `SELECT * FROM ${table} WHERE email = $1 AND password = $2`;
    }

    try {
      const result = await db.query(sql, [email, password]);

      if (result.rows.length > 0) {
        const user = result.rows[0];
        
        // Check if email is verified (for commuters only)
        if (hasVerification && !user.is_verified) {
          return res.json({ 
            success: false, 
            message: 'Email not verified. Please check your email for verification code.',
            requiresVerification: true,
            email: email
          });
        }

        res.json({ success: true, user: user });
      } else {
        res.json({ success: false, message: 'Invalid credentials' });
      }
    } catch (err) {
      console.error('SQL Error:', err);
      return res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }
};

module.exports = loginController;
