const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");
const distDir = path.join(projectRoot, "dist");

function run(cmd, args, env = {}) {
  console.log(`> ${cmd} ${args.join(" ")}`);
  const result = spawnSync(cmd, args, {
    cwd: projectRoot,
    stdio: "inherit",
    env: { ...process.env, ...env },
  });
  if (result.status !== 0) {
    console.error(`Command failed with exit code ${result.status}`);
    process.exit(result.status || 1);
  }
}

console.log("Building Expo web bundle...");

if (fs.existsSync(distDir)) {
  fs.rmSync(distDir, { recursive: true, force: true });
}

run("pnpm", ["exec", "expo", "export", "--platform", "web", "--output-dir", "dist"]);

const publicDir = path.join(projectRoot, "public");
if (fs.existsSync(publicDir)) {
  console.log("Copying public/ assets into dist/...");
  for (const entry of fs.readdirSync(publicDir, { withFileTypes: true })) {
    const src = path.join(publicDir, entry.name);
    const dest = path.join(distDir, entry.name);
    if (entry.isDirectory()) {
      fs.cpSync(src, dest, { recursive: true });
    } else {
      fs.cpSync(src, dest);
    }
  }
}

console.log("Web build complete: dist/");
