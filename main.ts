// Entry for the make.fun boost-x-daily-20261201-0600 bounty (Node 22, standard
// library only). It validates POSTS.json — every entry must be a distinct X
// status URL, at most 4 — then copies it to /output/POSTS.json and exits 0.
// The entry itself is the posts: 4 quote posts from @bsvbox, each answering a
// different @makefunai pool post and carrying the play code in its own words.
// The house reads POSTS.json from the repository and the posts from X.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const STATUS_URL = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;

const postsPath = join(BOT_DIR, 'POSTS.json');
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(postsPath, 'utf8'));
} catch (err) {
  console.error(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error('POSTS.json must list between 1 and 4 posts.');
  process.exit(1);
}
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string' || !STATUS_URL.test(post)) {
    console.error(`Not a valid X status URL: ${String(post)}`);
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error(`Duplicate post in POSTS.json: ${post}`);
    process.exit(1);
  }
  seen.add(post);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(postsPath, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
