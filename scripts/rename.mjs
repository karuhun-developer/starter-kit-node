import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import { extname, join, relative, resolve } from "node:path";

const [, , displayName, slugInput] = process.argv;

if (!displayName) {
  console.error('Usage: node scripts/rename.mjs "Nama Produk" nama-produk');
  process.exit(1);
}

const root = resolve(import.meta.dirname, "..");
const slug = (slugInput ?? displayName)
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "");

if (!/^[a-z][a-z0-9-]*$/.test(slug)) {
  console.error("Slug harus huruf kecil, angka, dan tanda hubung, dimulai dengan huruf.");
  process.exit(1);
}

const prefix = slug
  .split("-")
  .map((part) => part[0])
  .join("")
  .slice(0, 4);

const skipDirs = new Set([
  "node_modules",
  ".git",
  ".nuxt",
  ".output",
  "data",
  "coverage",
  "logs",
  ".agents",
  "dist",
]);

const textExtensions = new Set([
  ".ts",
  ".vue",
  ".js",
  ".mjs",
  ".cjs",
  ".json",
  ".md",
  ".yml",
  ".yaml",
  ".css",
  ".html",
  ".example",
  "",
]);

function replacements(content) {
  return content
    .replaceAll("Starter Kit Node", displayName)
    .replaceAll("Template GW", displayName)
    .replaceAll("template-gw", slug)
    .replaceAll("starter-kit-node", slug)
    .replaceAll("tg_session", `${prefix}_session`);
}

const changed = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (skipDirs.has(entry.name)) continue;
      await walk(join(directory, entry.name));
      continue;
    }

    if (!entry.isFile()) continue;

    const path = join(directory, entry.name);
    const name = entry.name;

    if (path === join(root, "scripts", "rename.mjs")) continue;

    if (name === "package-lock.json") {
      const content = await readFile(path, "utf8");
      const next = replacements(content);
      if (next !== content) {
        await writeFile(path, next, "utf8");
        changed.push(relative(root, path));
      }
      continue;
    }

    if (name.startsWith(".env") && name !== ".env.example") {
      const content = await readFile(path, "utf8");
      const next = replacements(content);
      if (next !== content) {
        await writeFile(path, next, "utf8");
        changed.push(relative(root, path));
      }
      continue;
    }

    if (!textExtensions.has(extname(name)) && name !== "Dockerfile" && name !== "Caddyfile") {
      continue;
    }

    const content = await readFile(path, "utf8");
    const next = replacements(content);
    if (next !== content) {
      await writeFile(path, next, "utf8");
      changed.push(relative(root, path));
    }
  }
}

const rootPackagePath = join(root, "package.json");
const rootPackage = JSON.parse(await readFile(rootPackagePath, "utf8"));
rootPackage.name = slug;
await writeFile(rootPackagePath, `${JSON.stringify(rootPackage, null, 2)}\n`, "utf8");

await walk(root);

console.log(`Renamed to "${displayName}" (${slug}).`);
console.log(`Cookie prefix: ${prefix}_session`);
console.log(`Files changed: ${changed.length + 1}`);
for (const file of changed) console.log(`  ${file}`);

const envPath = join(root, ".env");
try {
  await stat(envPath);
  console.log("\n.env diperbarui. Periksa nilai APP_NAME dan NUXT_PUBLIC_APP_NAME.");
} catch {
  console.log("\n.env tidak ada. Salin dari .env.example setelah rename.");
}

console.log("Jalankan npm install, lalu periksa README, PRD, dan DESIGN.");
