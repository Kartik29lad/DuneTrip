import { execSync } from "node:child_process";

const portArg = process.argv[2];
const port = Number(portArg);

if (!Number.isInteger(port) || port <= 0 || port > 65535) {
  console.error("Usage: node scripts/find-port.mjs <port>");
  process.exit(2);
}

function run(command) {
  return execSync(command, { stdio: ["ignore", "pipe", "ignore"] })
    .toString()
    .trim();
}

try {
  if (process.platform === "win32") {
    console.log("Run this in Command Prompt to find the PID:");
    console.log(`  netstat -ano | findstr :${port}`);
    console.log("Then stop it (PowerShell):");
    console.log("  Stop-Process -Id <PID> -Force");
    console.log("Or stop it (CMD):");
    console.log("  taskkill /PID <PID> /F");
    process.exit(0);
  }

  const pids = run(`sh -lc "lsof -nP -iTCP:${port} -sTCP:LISTEN -t 2>/dev/null || true"`);
  if (!pids) {
    console.log(`No TCP listeners found on port ${port}.`);
    process.exit(0);
  }
  console.log(`Port ${port} is in use by PID(s): ${pids.split(/\s+/).join(", ")}`);
} catch (err) {
  if (err && typeof err === "object") {
    const message = "message" in err ? err.message : "";
    const code = "code" in err ? err.code : "";
    if (message || code) console.error(`Error: ${String(code)} ${String(message)}`.trim());
  }
  console.log(
    `Could not inspect port ${port}. On Windows, ensure 'netstat' is available; on macOS/Linux, install 'lsof'.`
  );
  process.exit(1);
}
