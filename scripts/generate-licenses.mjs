#!/usr/bin/env node
/**
 * Generates src/data/third-party-licenses.json from package.json & node_modules
 * so /credits displays an accurate, automatically maintained open-source notice.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const deps = Object.keys({ ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) }).sort();

const items = deps.map((name) => {
  const pkgPath = path.join(root, "node_modules", name, "package.json");
  if (!fs.existsSync(pkgPath)) {
    return { name, version: "installed", license: "See package" };
  }
  const meta = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  return {
    name,
    version: meta.version || "unknown",
    license: typeof meta.license === "string" ? meta.license : meta.license?.type || "See repository",
    homepage: meta.homepage || "",
  };
});

fs.mkdirSync(path.join(root, "src", "data"), { recursive: true });
fs.writeFileSync(
  path.join(root, "src", "data", "third-party-licenses.json"),
  JSON.stringify({ generated_at: new Date().toISOString(), packages: items }, null, 2) + "\n",
  "utf8"
);
console.log(`Generated third-party-licenses.json with ${items.length} packages.`);
