// Builds the static site on this machine and publishes it to the gh-pages branch.
// That branch only holds generated files and is replaced on every run.
import { execFileSync, execSync } from "node:child_process";
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";

const BRANCH = "gh-pages";
const out = resolve("out");
const gitDir = join(out, ".git");

const remote = execFileSync("git", ["remote", "get-url", "origin"], { encoding: "utf8" }).trim();
const repo = basename(remote).replace(/\.git$/, "");
const basePath = repo.endsWith(".github.io") ? "" : `/${repo}`;

if (!process.argv.includes("--skip-build")) {
  execSync("npm run build", { stdio: "inherit", env: { ...process.env, PAGES_BASE_PATH: basePath } });
}
if (!existsSync(join(out, "index.html"))) throw new Error("out/index.html is missing. Run the build first.");

// Without this file GitHub Pages drops the _next folder.
writeFileSync(join(out, ".nojekyll"), "");

const git = (...args) => execFileSync("git", args, { cwd: out, stdio: "inherit" });
rmSync(gitDir, { recursive: true, force: true });
try {
  git("init", "--quiet");
  git("checkout", "--quiet", "-b", BRANCH);
  git("add", "--all");
  git("commit", "--quiet", "-m", "Publish site");
  git("push", "--force", remote, BRANCH);
} finally {
  rmSync(gitDir, { recursive: true, force: true });
}
console.log(`Pushed the built site to ${BRANCH}.`);
