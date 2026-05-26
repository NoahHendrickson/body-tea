import { execSync, spawn } from "node:child_process";
import { rmSync } from "node:fs";

const DEV_PORT = 3000;

function stopDevServer(port) {
  try {
    const pids = execSync(`lsof -ti :${port}`, { encoding: "utf8" }).trim();
    if (!pids) return;

    for (const pid of pids.split("\n")) {
      if (pid) execSync(`kill -9 ${pid}`);
    }

    console.log(`Stopped existing dev server on port ${port}`);
  } catch {
    // Nothing listening on the port.
  }
}

stopDevServer(DEV_PORT);
rmSync(".next", { recursive: true, force: true });
console.log("Cleared .next cache");

const child = spawn("npx", ["next", "dev", "--turbopack", "-p", String(DEV_PORT)], {
  stdio: "inherit",
  shell: false,
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
