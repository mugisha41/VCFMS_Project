const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all maintenance records
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT m.*, v.plate AS vehicle_plate, v.type AS vehicle_type
      FROM Maintenance m
      JOIN Vehicle v ON m.vehicle_id = v.id
      ORDER BY m.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create maintenance record
router.post('/', async (req, res) => {
  const { vehicle_id, maintenance_type, description, cost, maintenance_date, next_due_date, service_provider } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO Maintenance (vehicle_id, maintenance_type, description, cost, maintenance_date, next_due_date, service_provider) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [vehicle_id, maintenance_type, description, cost, maintenance_date, next_due_date, service_provider]
    );

    // Update vehicle status to Under Maintenance
    await db.query("UPDATE Vehicle SET status = 'Under Maintenance' WHERE id = ?", [vehicle_id]);

    res.status(201).json({ message: 'Maintenance record added successfully', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
