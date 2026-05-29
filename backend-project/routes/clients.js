const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all clients
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Client ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create client
router.post('/', async (req, res) => {
  const { full_name, phone, email, address, company } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO Client (full_name, phone, email, address, company) VALUES (?, ?, ?, ?, ?)',
      [full_name, phone, email, address, company]
    );
    res.status(201).json({ message: 'Client added successfully', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
