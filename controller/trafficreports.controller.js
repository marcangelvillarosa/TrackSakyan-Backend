const db = require('../database');
const cloudinary = require('cloudinary').v2;
const { Readable } = require('stream');

cloudinary.config({
  cloud_name: 'dabx61gn9',
  api_key: '568778585574721',
  api_secret: 'ZLWh362xBUdLRHkR_gfQ5RvOD7I',
});

const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'TrackSakay/TrafficReports' }, // Using a different folder
      (error, result) => {
        if (result) resolve(result);
        else reject(error);
      }
    );

    const readable = new Readable();
    readable._read = () => {};
    readable.push(buffer);
    readable.push(null);
    readable.pipe(stream);
  });
};

// Test endpoint to check if API is working
exports.testEndpoint = async (req, res) => {
  try {
    console.log('✅ Traffic reports test endpoint hit');
    res.json({
      success: true,
      message: 'Traffic reports API is working',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Test endpoint error:', error);
    res.status(500).json({
      success: false,
      message: 'Test failed',
      error: error.message
    });
  }
};

// Get all traffic reports
exports.getTrafficReports = async (req, res) => {
  try {
    console.log('📋 Fetching traffic reports...');
    
    // Simple query without joins first
    const sql = `
      SELECT 
        tr.*, 
        c."profile-image" 
      FROM traffic_reports tr
      LEFT JOIN commuters c ON tr.commuter_id = c.commuter_id
      ORDER BY tr.created_at DESC
    `;
    console.log('SQL Query:', sql);
    
    const result = await db.query(sql);
    console.log('✅ Query successful:', result.rows.length, 'rows found');
    
    // Format the response
    const posts = result.rows.map(row => ({
      traffic_report_id: row.traffic_report_id,
      report_text: row.report_text,
      image: row.image,
      location: typeof row.location === 'string' ? JSON.parse(row.location) : row.location,
      created_at: row.created_at,
      user_name: row.user_name,
      'profile-image': row['profile-image']
      
    }));
    
    res.json({
      success: true,
      posts: posts
    });
    
  } catch (error) {
    console.error('❌ Error fetching traffic reports:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Create a new traffic report
exports.createTrafficReport = async (req, res) => {
  try {
    console.log('📝 Creating traffic report with file upload...');

    // Text data is now in req.body, file is in req.file
    const { text, location, email, user_name } = req.body;
    const file = req.file;

 if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required to create a report.' });
    }

  const userQuery = 'SELECT commuter_id, fname FROM commuters WHERE email = $1';
  const userResult = await db.query(userQuery, [email]);

  if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

  const commuter_id = userResult.rows[0].commuter_id;
  const commuter_name = userResult.rows[0].fname; 

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    let imageUrl = null; // Default to null if no image is uploaded

    // If a file was included in the request, upload it to Cloudinary
    if (file) {
      console.log('🖼️ Image file detected, uploading to Cloudinary...');
      const result = await uploadToCloudinary(file.buffer);
      imageUrl = result.secure_url;
      console.log('✅ Image uploaded successfully:', imageUrl);
    }

    const insertSql = `
      INSERT INTO traffic_reports (commuter_id, report_text, image, location,  user_name)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `.trim();

    const insertValues = [
      commuter_id,
      text || '',
      imageUrl, // Save the Cloudinary URL (or null)
      location ? JSON.parse(location) : null, // Location sent via FormData will be a string, so we need to parse it
      commuter_name,
    ];

    console.log('--- DATABASE QUERY DEBUG ---');
    console.log('SQL:', insertSql.trim());
    console.log('VALUES:', insertValues);
    insertValues.forEach((val, i) => {
     console.log(`$${i + 1}:`, val, `(type: ${typeof val})`);
    });
    console.log('--------------------------');

    const insertResult = await db.query(insertSql, insertValues);
    const newReport = insertResult.rows[0];

    console.log('✅ New report created in DB:', newReport);

    res.json({
      success: true,
      post: {
        traffic_report_id: newReport.traffic_report_id,
        text: newReport.text,
        image: newReport.image, // This is now the URL
        location: typeof newReport.location === 'string' ? JSON.parse(newReport.location) : newReport.location,
        created_at: newReport.created_at,
        user_name: user_name || email.split('@')[0],
        'profile-image': userResult.rows[0]['profile-image']
      },
      message: 'Traffic report created successfully'
    });

  } catch (error) {
    console.error('❌ Error creating traffic report:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};