import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

console.log("Database configuration:");
console.log("Host:", process.env.DB_HOST);
console.log("Port:", process.env.DB_PORT);
console.log("Database:", process.env.DB_NAME);
console.log("User:", process.env.DB_USER);
console.log("Password loaded:", Boolean(process.env.DB_PASSWORD));

const { Pool } = pg;

export const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});

pool.on("connect", () => {
  console.log("Connected to PostgreSQL!");
});

pool.on("error", (error) => {
  console.error("Unexpected database error:", error);
});