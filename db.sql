CREATE DATABASE IF NOT EXISTS laundry_uas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE laundry_uas;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  nama VARCHAR(100) NOT NULL
);

CREATE TABLE customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  no_hp VARCHAR(20) NOT NULL UNIQUE,          -- satu nomor HP = satu pelanggan
  alamat TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  berat_kg DECIMAL(6,2) NOT NULL,
  paket ENUM('reguler','kilat') NOT NULL DEFAULT 'reguler',
  catatan TEXT NULL,
  kategori ENUM('biasa','noda','rawan_luntur') NOT NULL DEFAULT 'biasa',
  saran_penanganan VARCHAR(255) NULL,
  status ENUM('diterima','dicuci','diseterika','siap','diambil','batal') NOT NULL DEFAULT 'diterima',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);
