import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

const projectDocs = [
  "PRD.md",
  "CHANGELOG.md",
  "docs/architecture.md",
  "docs/database.md",
  "docs/api.md",
  "docs/deployment.md",
  "docs/testing.md",
];

const featureDirectory = join(root, "docs", "features");
const featureEntries = await readdir(featureDirectory, { withFileTypes: true });
const featureDocs = featureEntries
  .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
  .map((entry) => `docs/features/${entry.name}`)
  .filter((file) => !file.endsWith("README.md") && !file.endsWith("_template.md"))
  .sort();

const files = [...projectDocs, ...featureDocs];
const hits = [];

for (const file of files) {
  const content = await readFile(join(root, file), "utf8");

  content.split(/\r?\n/).forEach((line, index) => {
    if (/\bTODO:/.test(line)) {
      hits.push({ file, line: index + 1, text: line.trim() });
    }
  });
}

if (featureDocs.length === 0) {
  console.log(
    "Belum ada dokumen fitur. Buat dari docs/features/_template.md sebelum implementasi.",
  );
}

if (hits.length > 0) {
  console.error("Dokumen proyek masih berisi TODO:");
  for (const hit of hits) {
    console.error(`  ${hit.file}:${hit.line}  ${hit.text}`);
  }
  console.error(
    `\n${hits.length} penanda TODO tersisa. Isi dokumen sebelum menyatakan pekerjaan selesai.`,
  );
  process.exit(1);
}

console.log(`Dokumen proyek lengkap. ${files.length} file diperiksa, tidak ada TODO.`);
