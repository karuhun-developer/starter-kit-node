import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

if (!existsSync(".git") || process.env.CI) {
  process.exit(0);
}

const result = spawnSync("npx", ["husky"], {
  stdio: "inherit",
  shell: process.platform === "win32",
});
process.exit(result.status ?? 0);
