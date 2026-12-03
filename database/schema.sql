-- Rural Healthcare Connect - Database Schema (MySQL 8+ Compatible Reference)
-- Note: The application runs out-of-the-box using Node.js built-in SQLite (node:sqlite)
-- with an identical relational structure in database/db.js.

CREATE DATABASE IF NOT EXISTS rural_healthcare_connect;
USE rural_healthcare_connect;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('patient', 'admin') NOT NULL DEFAULT 'patient',
  village VARCHAR(120) DEFAULT '',
  district VARCHAR(120) DEFAULT '',
  age INT DEFAULT NULL,
  gender VARCHAR(20) DEFAULT '',
  blood_group VARCHAR(10) DEFAULT '',
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS hospitals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  facility_type ENUM('Hospital', 'Clinic', 'PHC', 'CHC') NOT NULL DEFAULT 'Hospital',
  address VARCHAR(255) NOT NULL,
  village_town VARCHAR(120) NOT NULL,
  district VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  emergency_phone VARCHAR(30) DEFAULT '',
  services TEXT NOT NULL,
  operating_hours VARCHAR(120) NOT NULL,
  has_emergency BOOLEAN NOT NULL DEFAULT FALSE,
  has_ambulance BOOLEAN NOT NULL DEFAULT FALSE,
  latitude DECIMAL(10, 6) NOT NULL,
  longitude DECIMAL(10, 6) NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(140) NOT NULL,
  specialization VARCHAR(100) NOT NULL,
  qualification VARCHAR(160) NOT NULL,
  experience_years INT NOT NULL DEFAULT 1,
  hospital_id INT NOT NULL,
  hospital_name VARCHAR(180) NOT NULL,
  languages VARCHAR(120) NOT NULL DEFAULT 'English, Telugu',
  consultation_days VARCHAR(120) NOT NULL DEFAULT 'Mon - Sat',
  availability_hours VARCHAR(100) NOT NULL DEFAULT '09:00 AM - 01:00 PM',
  available_slots TEXT NOT NULL,
  consultation_fee INT NOT NULL DEFAULT 0,
  avatar_url VARCHAR(255) NOT NULL,
  bio TEXT NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_code VARCHAR(30) NOT NULL UNIQUE,
  patient_id INT NULL,
  patient_name VARCHAR(140) NOT NULL,
  patient_phone VARCHAR(20) NOT NULL,
  patient_email VARCHAR(160) DEFAULT '',
  patient_village VARCHAR(120) DEFAULT '',
  doctor_id INT NOT NULL,
  hospital_id INT NOT NULL,
  appointment_date DATE NOT NULL,
  time_slot VARCHAR(30) NOT NULL,
  reason VARCHAR(255) DEFAULT '',
  status ENUM('confirmed', 'pending', 'completed', 'cancelled') NOT NULL DEFAULT 'confirmed',
  notification_sent BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS pharmacies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  store_type ENUM('Jan Aushadhi Kendra', 'Rural Pharmacy', '24x7 Medical Store') NOT NULL,
  address VARCHAR(255) NOT NULL,
  village_town VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  operating_hours VARCHAR(100) NOT NULL,
  medicines_available TEXT NOT NULL,
  is_24x7 BOOLEAN NOT NULL DEFAULT FALSE,
  latitude DECIMAL(10, 6) NOT NULL,
  longitude DECIMAL(10, 6) NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS health_camps (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  title_te VARCHAR(220) NOT NULL,
  camp_type VARCHAR(80) NOT NULL,
  location VARCHAR(200) NOT NULL,
  district VARCHAR(120) NOT NULL,
  camp_date DATE NOT NULL,
  timing VARCHAR(80) NOT NULL,
  organizer VARCHAR(160) NOT NULL,
  services TEXT NOT NULL,
  registrations_count INT NOT NULL DEFAULT 0,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS camp_registrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  camp_id INT NOT NULL,
  user_id INT NULL,
  patient_name VARCHAR(140) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  village VARCHAR(120) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (camp_id) REFERENCES health_camps(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  name VARCHAR(140) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(20) DEFAULT '',
  category ENUM('contact', 'feedback', 'complaint') NOT NULL DEFAULT 'feedback',
  subject VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  rating INT DEFAULT NULL,
  status ENUM('new', 'reviewed', 'resolved') NOT NULL DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  title VARCHAR(180) NOT NULL,
  title_te VARCHAR(220) DEFAULT '',
  message TEXT NOT NULL,
  message_te TEXT DEFAULT '',
  channel ENUM('in-app', 'sms-sim', 'email-sim') NOT NULL DEFAULT 'in-app',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
