import { spawn } from "node:child_process";
import path from "node:path";

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error("Usage: node scripts/turbo.mjs <turbo-args...>");
  process.exit(2);
}

const turboScript = path.join(process.cwd(), "node_modules", "turbo", "bin", "turbo");

const env = { ...process.env };

if (process.platform === "win32") {
  const shimBin = path.join(process.cwd(), "scripts", "bin");
  const pathKey = Object.keys(env).find((k) => k.toLowerCase() === "path") || "Path";
  env[pathKey] = `${shimBin};${env[pathKey] ?? ""}`;
}

const child = spawn(process.execPath, [turboScript, ...args], {
  stdio: "inherit",
  env,
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});
