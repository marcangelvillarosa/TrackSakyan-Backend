const db = require('../database');

const capacityController = {
  updateCapacity: async (req, res) => {
    const { driverID, action, email } = req.body;

    if (!driverID || !action || !email) {
      return res.status(400).json({ 
        success: false, 
        message: 'All fields are required' 
      });
    }

    const operation = action === 'add' ? '+ 1' : '- 1';
    const sql = `
      UPDATE drivers 
      SET capacity = GREATEST(0, capacity ${operation})
      WHERE driverid = $1 AND email = $2
      RETURNING capacity
    `;

    try {
      const result = await db.query(sql, [driverID, email]);

      if (result.rows.length === 0) {
        return res.status(404).json({ 
          success: false, 
          message: 'Driver not found' 
        });
      }

      res.json({
        success: true,
        newCapacity: result.rows[0].capacity,
        message: `Capacity ${action === 'add' ? 'increased' : 'decreased'} successfully`
      });
    } catch (err) {
      console.error('DB error:', err);
      return res.status(500).json({ 
        success: false, 
        message: 'Server error' 
      });
    }
  }
};

module.exports = capacityController;