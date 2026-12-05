import { spawn } from "node:child_process";

const packages = ["@app/api", "@app/web", "@app/worker"];
const isWindows = process.platform === "win32";
const children = [];

for (const workspace of packages) {
  const child = spawn("npm", ["run", "dev", "-w", workspace], {
    stdio: "inherit",
    shell: isWindows,
    env: process.env,
  });
  children.push(child);
  child.on("exit", (code) => {
    if (code && code !== 0) {
      console.error(`[dev] ${workspace} exited with code ${code}`);
    }
  });
}

function shutdown(signal) {
  for (const child of children) {
    if (!child.killed) child.kill(signal);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

for (const child of children) {
  child.on("exit", () => {
    if (children.every((item) => item.exitCode !== null)) {
      process.exit(0);
    }
  });
}
