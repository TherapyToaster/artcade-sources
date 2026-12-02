#!/usr/bin/env node
// Headless playtest. Prefers the Python Playwright runner (already used in this repo).
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const dir = dirname(fileURLToPath(import.meta.url));
const py = join(dir, "playtest.py");
const r = spawnSync("python3", [py], { stdio: "inherit", env: process.env });
process.exit(r.status == null ? 1 : r.status);
