import Database from "better-sqlite3";
import { drizzle, BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import path from "path";

// Database file path - stored in project root
const dbPath = path.join(process.cwd(), "sara.db");

// Lazy initialization to avoid issues during build
let _db: BetterSQLite3Database<typeof schema> | null = null;

function getDatabase(): BetterSQLite3Database<typeof schema> {
  if (!_db) {
    // Create SQLite database connection
    const sqlite = new Database(dbPath);

    // Enable WAL mode for better concurrent access
    sqlite.pragma("journal_mode = WAL");

    // Create Drizzle ORM instance
    _db = drizzle(sqlite, { schema });
  }
  return _db;
}

// Export a proxy that lazy-loads the database
export const db = new Proxy({} as BetterSQLite3Database<typeof schema>, {
  get(_, prop) {
    const database = getDatabase();
    const value = database[prop as keyof typeof database];
    if (typeof value === "function") {
      return value.bind(database);
    }
    return value;
  },
});

// Export schema for convenience
export * from "./schema";
