-- Initialize PostgreSQL database for modern-ecommerce
-- This script runs when the container is first created

-- Create additional databases for different environments
CREATE DATABASE modern_ecommerce_test;
CREATE DATABASE modern_ecommerce_staging;

-- Create a user for the application (optional, can use postgres user)
-- CREATE USER modern_ecommerce_user WITH PASSWORD 'secure_password';
-- GRANT ALL PRIVILEGES ON DATABASE modern_ecommerce_dev TO modern_ecommerce_user;
-- GRANT ALL PRIVILEGES ON DATABASE modern_ecommerce_test TO modern_ecommerce_user;
-- GRANT ALL PRIVILEGES ON DATABASE modern_ecommerce_staging TO modern_ecommerce_user;

-- Enable UUID extension for all databases
\c modern_ecommerce_dev;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

\c modern_ecommerce_test;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

\c modern_ecommerce_staging;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";