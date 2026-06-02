import { spawnSync } from "node:child_process";

function run(script, args) {
  const result = spawnSync(process.execPath, [script, ...args], { stdio: "inherit" });

  if (result.error) {
    console.error(result.error);
    process.exit(1);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run("node_modules/prisma/build/index.js", ["generate"]);

if (process.env.DATABASE_URL) {
  run("node_modules/prisma/build/index.js", ["migrate", "deploy"]);
  run("node_modules/tsx/dist/cli.mjs", ["prisma/seed.ts"]);
} else {
  console.warn("DATABASE_URL is not set. Skipping Prisma migrate deploy and seed.");
}

run("node_modules/next/dist/bin/next", ["build"]);
