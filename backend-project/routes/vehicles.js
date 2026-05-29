const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all vehicles
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Vehicle ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create vehicle
router.post('/', async (req, res) => {
  const { plate, type, make, model, year, color, status } = req.body;

  const fareMap = {
    'Sedan':       { base_fare: 25000, extra_km_charge: 500,  insurance_fee: 2000 },
    'Minibus':     { base_fare: 60000, extra_km_charge: 800,  insurance_fee: 5000 },
    'Cargo Truck': { base_fare: 80000, extra_km_charge: 1200, insurance_fee: 8000 },
    'SUV':         { base_fare: 45000, extra_km_charge: 700,  insurance_fee: 3500 }
  };

  const fares = fareMap[type];
  if (!fares) return res.status(400).json({ message: 'Invalid vehicle type' });

  try {
    const [result] = await db.query(
      'INSERT INTO Vehicle (plate, type, make, model, year, color, status, base_fare, extra_km_charge, insurance_fee) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [plate, type, make, model, year, color, status || 'Available', fares.base_fare, fares.extra_km_charge, fares.insurance_fee]
    );
    res.status(201).json({ message: 'Vehicle registered successfully', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
