const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all bookings
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.*, 
        c.full_name AS client_name, 
        v.plate AS vehicle_plate, v.type AS vehicle_type,
        d.full_name AS driver_name
      FROM Booking b
      JOIN Client c ON b.client_id = c.id
      JOIN Vehicle v ON b.vehicle_id = v.id
      JOIN Driver d ON b.driver_id = d.id
      ORDER BY b.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single booking
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.*, 
        c.full_name AS client_name, 
        v.plate AS vehicle_plate, v.type AS vehicle_type,
        d.full_name AS driver_name
      FROM Booking b
      JOIN Client c ON b.client_id = c.id
      JOIN Vehicle v ON b.vehicle_id = v.id
      JOIN Driver d ON b.driver_id = d.id
      WHERE b.id = ?
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Booking not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create booking
router.post('/', async (req, res) => {
  const { client_id, vehicle_id, driver_id, destination, start_date, end_date, distance_km, payment_status, notes } = req.body;

  try {
    // Check for double booking
    const [conflicts] = await db.query(`
      SELECT id FROM Booking 
      WHERE vehicle_id = ? 
        AND payment_status != 'Cancelled'
        AND (
          (start_date <= ? AND end_date >= ?) OR
          (start_date <= ? AND end_date >= ?) OR
          (start_date >= ? AND end_date <= ?)
        )
    `, [vehicle_id, end_date, start_date, start_date, start_date, start_date, end_date]);

    if (conflicts.length > 0) {
      return res.status(409).json({ message: 'Vehicle is already booked for the selected dates. Please choose different dates or a different vehicle.' });
    }

    // Get vehicle fare info
    const [vehicles] = await db.query('SELECT * FROM Vehicle WHERE id = ?', [vehicle_id]);
    if (vehicles.length === 0) return res.status(404).json({ message: 'Vehicle not found' });
    const vehicle = vehicles[0];

    // Calculate total fare
    const days = Math.ceil((new Date(end_date) - new Date(start_date)) / (1000 * 60 * 60 * 24)) + 1;
    const km = parseFloat(distance_km) || 0;
    const total_fare = (days * vehicle.base_fare) + (km * vehicle.extra_km_charge) + vehicle.insurance_fee;

    const [result] = await db.query(
      'INSERT INTO Booking (client_id, vehicle_id, driver_id, destination, start_date, end_date, distance_km, total_fare, payment_status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [client_id, vehicle_id, driver_id, destination, start_date, end_date, km, total_fare, payment_status || 'Pending', notes]
    );

    // Update vehicle status
    await db.query("UPDATE Vehicle SET status = 'Booked' WHERE id = ?", [vehicle_id]);

    res.status(201).json({ message: 'Booking created successfully', id: result.insertId, total_fare });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update booking
router.put('/:id', async (req, res) => {
  const { client_id, vehicle_id, driver_id, destination, start_date, end_date, distance_km, payment_status, notes } = req.body;
  try {
    const [vehicles] = await db.query('SELECT * FROM Vehicle WHERE id = ?', [vehicle_id]);
    if (vehicles.length === 0) return res.status(404).json({ message: 'Vehicle not found' });
    const vehicle = vehicles[0];

    const days = Math.ceil((new Date(end_date) - new Date(start_date)) / (1000 * 60 * 60 * 24)) + 1;
    const km = parseFloat(distance_km) || 0;
    const total_fare = (days * vehicle.base_fare) + (km * vehicle.extra_km_charge) + vehicle.insurance_fee;

    await db.query(
      'UPDATE Booking SET client_id=?, vehicle_id=?, driver_id=?, destination=?, start_date=?, end_date=?, distance_km=?, total_fare=?, payment_status=?, notes=? WHERE id=?',
      [client_id, vehicle_id, driver_id, destination, start_date, end_date, km, total_fare, payment_status, notes, req.params.id]
    );
    res.json({ message: 'Booking updated successfully', total_fare });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE booking
router.delete('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT vehicle_id FROM Booking WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Booking not found' });

    await db.query('DELETE FROM Booking WHERE id = ?', [req.params.id]);
    await db.query("UPDATE Vehicle SET status = 'Available' WHERE id = ?", [rows[0].vehicle_id]);
    res.json({ message: 'Booking deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET monthly report
router.get('/report/monthly', async (req, res) => {
  const { month, year } = req.query;
  try {
    const [rows] = await db.query(`
      SELECT 
        c.full_name AS ClientName,
        v.plate AS VehiclePlate,
        d.full_name AS DriverName,
        b.destination AS Destination,
        b.start_date AS StartDate,
        b.end_date AS EndDate,
        b.total_fare AS TotalFare,
        b.payment_status AS PaymentStatus
      FROM Booking b
      JOIN Client c ON b.client_id = c.id
      JOIN Vehicle v ON b.vehicle_id = v.id
      JOIN Driver d ON b.driver_id = d.id
      WHERE MONTH(b.start_date) = ? AND YEAR(b.start_date) = ?
      ORDER BY b.start_date ASC
    `, [month, year]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
