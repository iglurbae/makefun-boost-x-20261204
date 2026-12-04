// Boost-X daily entry program (Node 22, standard library only).
// The entry itself is the list of X posts in POSTS.json; this program's only
// job is to hand that list to the grader by copying it into the output
// directory, byte for byte, and exit 0. It runs twice and must write the
// same bytes both times, so it does no formatting, no timestamps, nothing
// that could differ between runs.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function main(): void {
  const source = join(botDir, 'POSTS.json');
  const target = join(outputDir, 'POSTS.json');
  const bytes = readFileSync(source);
  // Parse once so a malformed list fails loudly here instead of downstream.
  const parsed = JSON.parse(bytes.toString('utf8')) as { posts?: unknown };
  if (!Array.isArray(parsed.posts) || parsed.posts.length === 0) {
    throw new Error('POSTS.json must hold a non-empty "posts" array');
  }
  for (const item of parsed.posts) {
    if (typeof item !== 'string' || !/^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(item)) {
      throw new Error(`POSTS.json holds a bad post address: ${String(item)}`);
    }
  }
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(target, bytes);
}

try {
  main();
} catch (err) {
  console.error(`boost-x entry failed: ${(err as Error).message}`);
  process.exit(1);
}
