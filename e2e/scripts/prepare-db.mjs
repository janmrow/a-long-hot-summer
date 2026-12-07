import { execFileSync } from "node:child_process";
import { rmSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDirectory, "..", "..");
const backendDirectory = path.join(repoRoot, "backend");
const temporaryDirectory = path.join(repoRoot, "e2e", ".tmp");
const databasePath = path.join(temporaryDirectory, "e2e.sqlite3");

rmSync(temporaryDirectory, { recursive: true, force: true });
mkdirSync(temporaryDirectory, { recursive: true });

const environment = {
  ...process.env,
  DATABASE_URL: `sqlite:///${databasePath}`,
};
const options = {
  cwd: backendDirectory,
  env: environment,
  stdio: "inherit",
};

console.log("Applying migrations to the isolated E2E database…");
execFileSync("uv", ["run", "alembic", "upgrade", "head"], options);

console.log("Seeding the isolated E2E database…");
execFileSync("uv", ["run", "python", "-m", "app.seed"], options);
