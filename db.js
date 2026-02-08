const { Pool } = require("pg");

const pool = new Pool({
  host: "localhost",
  port: 5433,
  user: "postgres",
  password: "ankit123",
  database: "car_booking_db",
});

module.exports = pool;