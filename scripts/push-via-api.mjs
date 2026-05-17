#!/usr/bin/env node
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, unlinkSync, existsSync } from "node:fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = process.argv[2] || "ksksjs56/cerumist";
const [owner, repo] = target.split("/");

async function main() {
  const commitMsg = execSync("git log -1 --format=%s", { cwd: root, encoding: "utf8" }).trim();
  const files = execSync("git ls-tree -r HEAD --name-only", { cwd: root, encoding: "utf8" })
    .trim()
    .split("\n")
    .filter(Boolean);

  console.log(`Uploading ${files.length} files to ${owner}/${repo}...`);

  const treeItems = [];
  let i = 0;
  for (const path of files) {
    i++;
    const full = join(root, path);
    if (!existsSync(full)) continue;
    const buf = readFileSync(full);
    const b64 = buf.toString("base64");
    const blobPath = join(root, ".blob-tmp.json");
    writeFileSync(blobPath, JSON.stringify({ content: b64, encoding: "base64" }));
    const blob = JSON.parse(
      execSync(`gh api repos/${owner}/${repo}/git/blobs -X POST --input "${blobPath}"`, {
        encoding: "utf8",
        cwd: root,
        maxBuffer: 50 * 1024 * 1024,
      })
    );
    unlinkSync(blobPath);
    treeItems.push({ path, mode: "100644", type: "blob", sha: blob.sha });
    if (i % 10 === 0) console.log(`  blobs ${i}/${files.length}`);
  }

  let parentSha = "";
  let baseTree = "";
  try {
    parentSha = JSON.parse(
      execSync(`gh api repos/${owner}/${repo}/git/refs/heads/main`, { encoding: "utf8" })
    ).object.sha;
    baseTree = JSON.parse(
      execSync(`gh api repos/${owner}/${repo}/git/commits/${parentSha}`, { encoding: "utf8" })
    ).tree.sha;
  } catch {
    /* empty */
  }

  const treePath = join(root, ".tree-tmp.json");
  writeFileSync(
    treePath,
    JSON.stringify(baseTree ? { base_tree: baseTree, tree: treeItems } : { tree: treeItems })
  );
  const tree = JSON.parse(
    execSync(`gh api repos/${owner}/${repo}/git/trees -X POST --input "${treePath}"`, {
      encoding: "utf8",
      maxBuffer: 50 * 1024 * 1024,
    })
  );
  unlinkSync(treePath);

  const commitPath = join(root, ".commit-tmp.json");
  writeFileSync(
    commitPath,
    JSON.stringify({
      message: commitMsg,
      tree: tree.sha,
      parents: parentSha ? [parentSha] : [],
    })
  );
  const commit = JSON.parse(
    execSync(`gh api repos/${owner}/${repo}/git/commits -X POST --input "${commitPath}"`, {
      encoding: "utf8",
    })
  );
  unlinkSync(commitPath);

  const refPath = join(root, ".ref-tmp.json");
  writeFileSync(refPath, JSON.stringify({ sha: commit.sha, force: true }));
  try {
    execSync(`gh api repos/${owner}/${repo}/git/refs/heads/main -X PATCH --input "${refPath}"`, {
      encoding: "utf8",
    });
  } catch {
    writeFileSync(refPath, JSON.stringify({ ref: "refs/heads/main", sha: commit.sha }));
    execSync(`gh api repos/${owner}/${repo}/git/refs -X POST --input "${refPath}"`, {
      encoding: "utf8",
    });
  }
  unlinkSync(refPath);

  console.log(`Done: https://github.com/${owner}/${repo}`);
  console.log(`Pages: https://${owner}.github.io/${repo}/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
