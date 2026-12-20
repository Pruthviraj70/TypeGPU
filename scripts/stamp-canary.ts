#!/usr/bin/env bun

import { $ } from 'bun';
import { join } from 'node:path';
import { getPackages } from './_utils.ts';

/**
 * Rewrites the version of every public package to a canary version derived from HEAD,
 * e.g. `0.13.0-canary-20261218122212-1c90d773b`. Meant to be published, not committed.
 */
async function main() {
  const commitSeconds = Number((await $`git show -s --format=%ct HEAD`.text()).trim());
  const timestamp = new Date(commitSeconds * 1000).toISOString().replace(/\D/g, '').slice(0, 14);
  const sha = (await $`git rev-parse --short=9 HEAD`.text()).trim();

  const packages = (await getPackages()).filter((pkg) => !pkg.private);
  const nameWidth = Math.max(...packages.map((pkg) => pkg.name.length));

  for (const { dir, name, version } of packages) {
    // The next minor, so that a patch released in the meantime never sorts above a canary
    const [major, minor] = version.split('.');
    const canaryVersion = `${major}.${Number(minor) + 1}.0-canary-${timestamp}-${sha}`;

    const packageJsonPath = join(dir, 'package.json');
    const packageJson = await Bun.file(packageJsonPath).json();
    packageJson.version = canaryVersion;
    await Bun.write(packageJsonPath, `${JSON.stringify(packageJson, undefined, 2)}\n`);

    console.log(`  ${name.padEnd(nameWidth)}  ${version.padEnd(10)}  ->  ${canaryVersion}`);
  }
}

await main();
