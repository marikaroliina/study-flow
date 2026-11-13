import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const isTest = process.env.NODE_ENV === "test";

const databaseName = isTest
  ? process.env.TEST_DB_NAME
  : process.env.DB_NAME;

// Turvallisuustarkistukset
if (isTest && databaseName !== "study_flow_test") {
  throw new Error(
    "Tests must use the study_flow_test database!"
  );
}

if (!isTest && databaseName === "study_flow_test") {
  throw new Error(
    "Development backend cannot use the test database!"
  );
}

if (!databaseName) {
  throw new Error("Database name is missing!");
}

console.log("Database configuration:");
console.log("Database:", databaseName);

export const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: databaseName,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});

pool.on("connect", () => {
  console.log("Connected to PostgreSQL!");
});

pool.on("error", (error) => {
  console.error("Unexpected database error:", error);
});