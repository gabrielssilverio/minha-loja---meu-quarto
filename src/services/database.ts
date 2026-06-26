import Database from "@tauri-apps/plugin-sql";

let db: Database | null = null;

export async function getDb(): Promise<Database> {
  if (!db) {
    db = await Database.load("sqlite:minhaloja.db");
  }
  return db;
}

export async function execute(query: string, bindings: unknown[] = []) {
  const database = await getDb();
  return database.execute(query, bindings);
}

export async function select<T>(query: string, bindings: unknown[] = []): Promise<T[]> {
  const database = await getDb();
  return database.select<T[]>(query, bindings);
}
