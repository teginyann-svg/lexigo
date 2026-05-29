import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";

function pad2(n) {
  return String(n).padStart(2, "0");
}

function timestamp() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}_${pad2(d.getHours())}-${pad2(
    d.getMinutes(),
  )}-${pad2(d.getSeconds())}`;
}

const projectRoot = process.cwd();
const projectName = path.basename(projectRoot);
const desktop = path.join(os.homedir(), "Desktop");
const outPath = path.join(desktop, `${projectName}_export_${timestamp()}.zip`);

// Use `zip` (available on macOS) and exclude heavyweight folders/files.
const excludes = [
  `${projectName}/.git/*`,
  `${projectName}/node_modules/*`,
  `${projectName}/dist/*`,
  `${projectName}/server/data/*`,
  `${projectName}/**/.DS_Store`,
  `${projectName}/**/.vite/*`,
  `${projectName}/**/.turbo/*`,
  `${projectName}/**/.cache/*`,
];

// zip needs to run from parent directory to keep a clean root folder in the archive
const cwd = path.dirname(projectRoot);
const args = ["-r", outPath, projectName, "-x", ...excludes];
execFileSync("zip", args, { stdio: "inherit", cwd });
console.log(`\nExport created: ${outPath}\n`);

