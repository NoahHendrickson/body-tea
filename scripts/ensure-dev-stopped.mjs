import { execSync } from "node:child_process";

const DEV_PORT = 3000;

function isPortInUse(port) {
  try {
    execSync(`lsof -ti :${port}`, { stdio: ["ignore", "pipe", "ignore"] });
    return true;
  } catch {
    return false;
  }
}

if (isPortInUse(DEV_PORT)) {
  console.error(
    `\nBuild blocked: dev server is still running on port ${DEV_PORT}.`
  );
  console.error(
    "Stop it first (Ctrl+C in the dev terminal), then run build again."
  );
  console.error(
    "Running build while dev is up corrupts .next and causes blank 500 pages.\n"
  );
  process.exit(1);
}
