const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all drivers
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Driver ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create driver
router.post('/', async (req, res) => {
  const { full_name, license_number, license_expiry, phone, email, address, status } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO Driver (full_name, license_number, license_expiry, phone, email, address, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [full_name, license_number, license_expiry, phone, email, address, status || 'Active']
    );
    res.status(201).json({ message: 'Driver enrolled successfully', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
