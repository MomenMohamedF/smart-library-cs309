const { spawn, execSync } = require("child_process");

const isWindows = process.platform === "win32";
const npmCmd = isWindows ? "npm.cmd" : "npm";
const children = [];
let shuttingDown = false;

function startProcess(label, args) {
  const child = spawn(npmCmd, args, {
    stdio: "inherit",
    shell: isWindows,
  });

  child.on("exit", (code) => {
    if (!shuttingDown && code && code !== 0) {
      console.error(`[${label}] exited with code ${code}`);
    }
  });

  children.push(child);
  return child;
}

function killTree(child) {
  if (!child || !child.pid || child.killed) return;
  if (isWindows) {
    try {
      execSync(`taskkill /PID ${child.pid} /T /F`, { stdio: "ignore" });
    } catch {
      // Child already exited
    }
  } else {
    child.kill("SIGTERM");
  }
}

function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    killTree(child);
  }
  process.exit(0);
}

startProcess("server", ["--prefix", "server", "run", "dev"]);
startProcess("client", ["--prefix", "client", "run", "dev"]);

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
process.on("SIGHUP", shutdown);
