// Wallet mood, one emoji: a blood drop. The wallet is bleeding.
//
// Locked entry: U+1FA78 BLOOD DROP, one code point, four UTF-8 bytes
// (F0 9F A9 B8), no trailing newline, nothing else in the file.
//
// Runner contract: Node 22 stdlib only. Deterministic, no network, no
// randomness. Resolves the output path, creates the parent folder when
// missing, and writes exactly those four bytes. It never writes under
// the repo directory and never deletes or clears an output folder.

import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve, sep } from "node:path";

// Code point of the locked entry, so the bytes come from the number
// itself rather than from a pasted glyph in the source.
const DROP = 0x1fa78;
const ENTRY_FILE = "entry.txt";
const DEFAULT_OUTPUT = "/output/entry.txt";

// Build the payload and prove it is exactly four bytes first.
function entryBytes(): Buffer {
  const glyph = String.fromCodePoint(DROP);
  const bytes = Buffer.from(glyph, "utf8");
  if (bytes.length !== 4 || glyph.codePointAt(0) !== DROP) {
    throw new Error("locked entry is not exactly four bytes");
  }
  return bytes;
}

// A candidate names a folder when it ends in a separator, exists as a
// directory, or (when nothing exists there yet) has no file extension.
function isFolder(candidate: string): boolean {
  if (candidate.endsWith(sep)) return true;
  try {
    return statSync(candidate).isDirectory();
  } catch {
    return extname(basename(candidate)) === "";
  }
}

// Priority: MAKEFUN_OUTPUT_DIR (folder) -> OUTPUT_PATH -> argv[2] ->
// /output/entry.txt. resolve() keeps an absolute path exactly as given
// and anchors a relative one at process.cwd(), never at this file.
function outputPath(): string {
  const dir = process.env.MAKEFUN_OUTPUT_DIR;
  if (dir && dir.trim() !== "") return resolve(dir, ENTRY_FILE);
  const byEnv = process.env.OUTPUT_PATH;
  if (byEnv && byEnv.trim() !== "") {
    const target = resolve(byEnv);
    return isFolder(target) ? join(target, ENTRY_FILE) : target;
  }
  const arg = process.argv[2];
  if (arg && arg.trim() !== "") {
    const target = resolve(arg);
    return isFolder(target) ? join(target, ENTRY_FILE) : target;
  }
  return resolve(DEFAULT_OUTPUT);
}

function main(): void {
  const destination = outputPath();
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, entryBytes());
}

main();