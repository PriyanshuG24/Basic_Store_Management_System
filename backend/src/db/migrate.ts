import path from "node:path";
import fs from "node:fs";
import { logger } from "../lib/logger.js";
import { query } from "./db.js";

const migrationsDir = path.resolve(process.cwd(), "src", "migrations");
export async function migrate() {
    logger.info("Migrating database started");
    const migrationFiles = fs
        .readdirSync(migrationsDir)
        .filter((file) => file.endsWith(".sql"))
        .sort();
    if (migrationFiles.length === 0) {
        logger.info("No migrations to run");
        return;
    }
    for (const file of migrationFiles) {
        const fullPath = path.join(migrationsDir, file);
        const sql = fs.readFileSync(fullPath, "utf-8");
        logger.info(`Running migration ${file}`);
        await query(sql);
        logger.info(`Finished migration ${file}`);
    }
}
migrate()
    .then(() => {
        logger.info("All migrations completed");
        process.exit(0);
    })
    .catch((error) => {
        logger.error("Migrating database failed", error);
        process.exit(1);
    });
