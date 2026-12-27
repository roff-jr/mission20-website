/**
 * A complete test backend on this machine: Postgres, Supabase Auth, the
 * Supabase database API (PostgREST) and Supabase Storage, the same programs a
 * hosted project runs, with this repository's migrations applied.
 *
 *   node tests/stack/stack.mjs start   (re)creates everything from nothing
 *   node tests/stack/stack.mjs stop
 *   node tests/stack/stack.mjs run <command>   runs it with the site's settings for this backend
 *
 * Needs Postgres 16 and the programs fetched by tests/stack/fetch.sh. Every
 * key here is made for this machine only and opens nothing else.
 */
import { spawn, spawnSync } from "node:child_process";
import { createHmac } from "node:crypto";
import { existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const work = join(root, ".stack");
const bin = process.env.STACK_BIN ?? join(work, "bin");
const pgBin = process.env.PG_BIN ?? "/usr/lib/postgresql/16/bin";
const pgData = process.env.PG_DATA ?? "/var/lib/postgresql/m20-test";
const site = process.env.STACK_SITE ?? "http://localhost:3100";
export const PORTS = { gateway: 54321, db: 54322, auth: 54323, rest: 54324, storage: 54325, smtp: 54326 };

const secret = "local-test-secret-that-opens-nothing-else-0123456789";
const b64 = (v) => Buffer.from(typeof v === "string" ? v : JSON.stringify(v)).toString("base64url");
const jwt = (role) => {
  const body = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ role, iss: "stack", iat: 1700000000, exp: 4000000000 })}`;
  return `${body}.${createHmac("sha256", secret).update(body).digest("base64url")}`;
};
const db = (user = "postgres") => `postgres://${user}:postgres@127.0.0.1:${PORTS.db}/postgres?sslmode=disable`;

const pidFile = join(work, "pids.json");
const asPostgres = (cmd, args) =>
  spawnSync("runuser", ["-u", "postgres", "--", join(pgBin, cmd), ...args], { encoding: "utf8" });

function stop() {
  if (existsSync(pidFile)) {
    for (const pid of JSON.parse(readFileSync(pidFile, "utf8"))) {
      try {
        process.kill(pid);
      } catch {
        /* already gone */
      }
    }
    rmSync(pidFile);
  }
  if (existsSync(pgData)) asPostgres("pg_ctl", ["-D", pgData, "-m", "immediate", "stop"]);
}

const pids = [];
function run(name, cmd, args, env, cwd = work) {
  const log = openSync(join(work, `${name}.log`), "w");
  const child = spawn(cmd, args, {
    cwd,
    env: { PATH: process.env.PATH, ...env },
    detached: true,
    stdio: ["ignore", log, log],
  });
  child.unref();
  pids.push(child.pid);
  writeFileSync(pidFile, JSON.stringify(pids));
}

async function up(name, url) {
  for (let i = 0; i < 150; i++) {
    try {
      if ((await fetch(url)).status < 500) return;
    } catch {
      /* not yet */
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`${name} did not start; see .stack/${name}.log`);
}

export function sql(input, { stopOnError = true } = {}) {
  const r = spawnSync("psql", [db(), "-X", "-q", "-At", "-v", `ON_ERROR_STOP=${stopOnError ? 1 : 0}`, "-f", "-"], {
    input,
    encoding: "utf8",
  });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  return r.stdout.trim();
}

async function start() {
  stop();
  mkdirSync(work, { recursive: true });
  rmSync(join(work, "files"), { recursive: true, force: true });
  rmSync(pgData, { recursive: true, force: true });
  const made = asPostgres("initdb", ["-D", pgData, "-U", "postgres", "-A", "trust", "-E", "UTF8", "--no-sync"]);
  if (made.status !== 0) throw new Error(made.stderr);
  const began = asPostgres("pg_ctl", [
    "-D",
    pgData,
    "-w",
    "-l",
    join(pgData, "server.log"),
    "-o",
    `-p ${PORTS.db} -c listen_addresses=127.0.0.1 -c fsync=off -c unix_socket_directories=${pgData}`,
    "start",
  ]);
  if (began.status !== 0) throw new Error(began.stdout + began.stderr);
  sql(readFileSync(join(here, "roles.sql"), "utf8"));

  const keys = { anon: jwt("anon"), service: jwt("service_role") };
  run("gateway", process.execPath, [join(here, "gateway.mjs")], {
    STACK_PORTS: JSON.stringify(PORTS),
    STACK_TEMPLATES: join(root, "supabase/templates"),
  });

  const authEnv = {
    GOTRUE_DB_DRIVER: "postgres",
    DATABASE_URL: db("supabase_auth_admin"),
    GOTRUE_DB_MIGRATIONS_PATH: join(bin, "auth/migrations"),
    GOTRUE_API_HOST: "127.0.0.1",
    PORT: String(PORTS.auth),
    API_EXTERNAL_URL: `http://127.0.0.1:${PORTS.gateway}/auth/v1`,
    GOTRUE_SITE_URL: site,
    GOTRUE_URI_ALLOW_LIST: `${site}/**`,
    GOTRUE_JWT_SECRET: secret,
    GOTRUE_JWT_EXP: "3600",
    GOTRUE_JWT_AUD: "authenticated",
    GOTRUE_JWT_DEFAULT_GROUP_NAME: "authenticated",
    GOTRUE_JWT_ADMIN_ROLES: "service_role",
    GOTRUE_EXTERNAL_EMAIL_ENABLED: "true",
    GOTRUE_MAILER_AUTOCONFIRM: "false",
    GOTRUE_PASSWORD_MIN_LENGTH: "10",
    GOTRUE_SMTP_HOST: "127.0.0.1",
    GOTRUE_SMTP_PORT: String(PORTS.smtp),
    GOTRUE_SMTP_ADMIN_EMAIL: "portal@example.com",
    GOTRUE_SMTP_SENDER_NAME: "MISSION 20",
    GOTRUE_SMTP_MAX_FREQUENCY: "1s",
    GOTRUE_RATE_LIMIT_EMAIL_SENT: "10000",
    GOTRUE_MAILER_SUBJECTS_CONFIRMATION: "Confirm your email for MISSION 20",
    GOTRUE_MAILER_SUBJECTS_RECOVERY: "Set a new MISSION 20 password",
    GOTRUE_MAILER_TEMPLATES_CONFIRMATION: `http://127.0.0.1:${PORTS.gateway}/templates/confirm-signup.html`,
    GOTRUE_MAILER_TEMPLATES_RECOVERY: `http://127.0.0.1:${PORTS.gateway}/templates/reset-password.html`,
  };
  const migrated = spawnSync(join(bin, "auth/auth"), ["migrate"], {
    cwd: join(bin, "auth"),
    env: authEnv,
    encoding: "utf8",
  });
  if (migrated.status !== 0) throw new Error(migrated.stderr);
  run("auth", join(bin, "auth/auth"), ["serve"], authEnv, join(bin, "auth"));
  run(
    "storage",
    process.execPath,
    ["dist/start/server.js"],
    {
      NODE_ENV: "production",
      SERVER_HOST: "127.0.0.1",
      SERVER_PORT: String(PORTS.storage),
      AUTH_JWT_SECRET: secret,
      AUTH_JWT_ALGORITHM: "HS256",
      ANON_KEY: keys.anon,
      SERVICE_KEY: keys.service,
      TENANT_ID: "stub",
      DATABASE_URL: db("supabase_storage_admin"),
      DB_INSTALL_ROLES: "false",
      DB_SUPER_USER: "postgres",
      UPLOAD_FILE_SIZE_LIMIT: "52428800",
      STORAGE_BACKEND: "file",
      STORAGE_FILE_BACKEND_PATH: join(work, "files"),
      FILE_STORAGE_BACKEND_PATH: join(work, "files"),
      STORAGE_S3_BUCKET: "stub",
      STORAGE_S3_REGION: "local",
      IMAGE_TRANSFORMATION_ENABLED: "false",
      PG_QUEUE_ENABLE: "false",
      LOG_LEVEL: "warn",
    },
    join(bin, "storage"),
  );
  await Promise.all([
    up("auth", `http://127.0.0.1:${PORTS.auth}/health`),
    up("storage", `http://127.0.0.1:${PORTS.storage}/status`),
  ]);

  const dir = join(root, "supabase/migrations");
  for (const file of readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    const body = readFileSync(join(dir, file), "utf8").replace(/create extension if not exists pg_cron[^;]*;/g, "");
    try {
      sql(`begin;\n${body}\ncommit;`);
    } catch (e) {
      throw new Error(`${file}: ${e.message}`);
    }
  }
  run("rest", join(bin, "postgrest"), [], {
    PGRST_DB_URI: db("authenticator"),
    PGRST_DB_SCHEMAS: "public",
    PGRST_DB_ANON_ROLE: "anon",
    PGRST_JWT_SECRET: secret,
    PGRST_SERVER_HOST: "127.0.0.1",
    PGRST_SERVER_PORT: String(PORTS.rest),
    PGRST_DB_MAX_ROWS: "1000",
  });
  await up("rest", `http://127.0.0.1:${PORTS.gateway}/rest/v1/`);

  writeFileSync(
    join(work, "site.env"),
    Object.entries({
      SUPABASE_URL: `http://127.0.0.1:${PORTS.gateway}`,
      SUPABASE_PUBLISHABLE_KEY: keys.anon,
      SUPABASE_SERVICE_ROLE_KEY: keys.service,
      RATE_LIMIT_SALT: "s".repeat(40),
      CRON_SECRET: "c".repeat(40),
      RESEND_API_KEY: "local-test-key",
      RESEND_API_URL: `http://127.0.0.1:${PORTS.gateway}/resend`,
      PORTAL_EMAIL_FROM: "MISSION 20 <portal@example.com>",
      PORTAL_NOTIFY_TO: "team@example.com",
    })
      .map(([k, v]) => `${k}=${v}`)
      .join("\n") + "\n",
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === "stop") stop();
  else if (process.argv[2] === "run") {
    process.loadEnvFile(join(work, "site.env"));
    const [cmd, ...args] = process.argv.slice(3);
    process.exitCode = spawnSync(cmd, args, { stdio: "inherit", env: process.env }).status ?? 1;
  } else {
    const t = Date.now();
    await start();
    console.log(`test backend ready in ${((Date.now() - t) / 1000).toFixed(1)}s on port ${PORTS.gateway}`);
  }
}
