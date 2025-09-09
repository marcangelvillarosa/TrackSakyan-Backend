const db = require('../database');

exports.getProfileByEmail = async (req, res) => {
  try {
    const { email } = req.params;
    
    if (!email) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email is required' 
      });
    }

    // Determine which table to query based on email domain
    const isDriver = email.endsWith('@driver.com');
    const table = isDriver ? 'drivers' : 'commuters';

    const sql = `SELECT * FROM ${table} WHERE email = $1`;
    const result = await db.query(sql, [email]);

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    const user = result.rows[0];
    
    res.json({
      success: true,
      user: {
        email: user.email,
        fname: user.fname,
        lastname: user.lastname,
        role: isDriver ? 'driver' : 'passenger',
        imageurl: user.imageurl,
        capacity: user.capacity,
        route: user.route,
        contact_number: user.contact_number,
        address: user.address,
        // Include all other fields from your table
        ...user
      }
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};