import { Level } from "level";

const DATABASE_PATH = process.env.LEVELDB_PATH || "./data/crudt1-db";

let databaseInstance: Level<string, string> | null = null;

export function getDatabase(): Level<string, string> {
  if (!databaseInstance) {
    databaseInstance = new Level<string, string>(DATABASE_PATH, {
      valueEncoding: "json",
    });
  }
  return databaseInstance;
}
