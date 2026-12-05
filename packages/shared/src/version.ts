import { readFileSync } from "node:fs";

type PackageFile = { name?: string; version?: string };

let cached: PackageFile | null = null;

export function readRootPackage(): PackageFile {
  if (cached) return cached;
  const file = new URL("../../../package.json", import.meta.url);
  cached = JSON.parse(readFileSync(file, "utf8")) as PackageFile;
  return cached;
}

export function appVersion(): string {
  return process.env.APP_VERSION ?? readRootPackage().version ?? "0.0.0";
}
