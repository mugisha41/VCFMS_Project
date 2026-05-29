-- Create and use VCFMS database
CREATE DATABASE IF NOT EXISTS VCFMS;
USE VCFMS;

-- Users table for login
CREATE TABLE IF NOT EXISTS Users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Vehicle table
CREATE TABLE IF NOT EXISTS Vehicle (
  id INT AUTO_INCREMENT PRIMARY KEY,
  plate VARCHAR(20) NOT NULL UNIQUE,
  type ENUM('Sedan', 'Minibus', 'Cargo Truck', 'SUV') NOT NULL,
  make VARCHAR(100),
  model VARCHAR(100),
  year INT,
  color VARCHAR(50),
  status ENUM('Available', 'Booked', 'Under Maintenance') DEFAULT 'Available',
  base_fare DECIMAL(10,2) NOT NULL,
  extra_km_charge DECIMAL(10,2) NOT NULL,
  insurance_fee DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Driver table
CREATE TABLE IF NOT EXISTS Driver (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  license_number VARCHAR(50) NOT NULL UNIQUE,
  license_expiry DATE NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(100),
  address TEXT,
  status ENUM('Active', 'Inactive') DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Client table
CREATE TABLE IF NOT EXISTS Client (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(100),
  address TEXT,
  company VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Booking table
CREATE TABLE IF NOT EXISTS Booking (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  vehicle_id INT NOT NULL,
  driver_id INT NOT NULL,
  destination VARCHAR(255) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  distance_km DECIMAL(10,2) DEFAULT 0,
  total_fare DECIMAL(10,2),
  payment_status ENUM('Pending', 'Paid', 'Cancelled') DEFAULT 'Pending',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES Client(id),
  FOREIGN KEY (vehicle_id) REFERENCES Vehicle(id),
  FOREIGN KEY (driver_id) REFERENCES Driver(id)
);

-- Maintenance table
CREATE TABLE IF NOT EXISTS Maintenance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  maintenance_type VARCHAR(150) NOT NULL,
  description TEXT,
  cost DECIMAL(10,2),
  maintenance_date DATE NOT NULL,
  next_due_date DATE,
  service_provider VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES Vehicle(id)
);

-- Insert default admin user (password: admin123)
INSERT IGNORE INTO Users (username, password) VALUES ('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- Insert sample vehicles
INSERT IGNORE INTO Vehicle (plate, type, make, model, year, color, base_fare, extra_km_charge, insurance_fee) VALUES
('RAB 001A', 'Sedan', 'Toyota', 'Corolla', 2020, 'White', 25000, 500, 2000),
('RAB 002B', 'Minibus', 'Toyota', 'Hiace', 2019, 'Silver', 60000, 800, 5000),
('RAB 003C', 'Cargo Truck', 'Isuzu', 'NPR', 2021, 'Blue', 80000, 1200, 8000),
('RAB 004D', 'SUV', 'Toyota', 'Land Cruiser', 2022, 'Black', 45000, 700, 3500);

-- Insert sample drivers
INSERT IGNORE INTO Driver (full_name, license_number, license_expiry, phone, email) VALUES
('Jean Pierre Habimana', 'DL-2020-001', '2026-12-31', '+250780001111', 'jp.habimana@email.com'),
('Marie Claire Uwimana', 'DL-2019-002', '2025-09-30', '+250780002222', 'mc.uwimana@email.com');

-- Insert sample clients
INSERT IGNORE INTO Client (full_name, phone, email, company) VALUES
('Rwanda Development Board', '+250788100100', 'info@rdb.rw', 'RDB'),
('Kigali City Tours', '+250788200200', 'info@kigalitours.rw', 'KCT');
