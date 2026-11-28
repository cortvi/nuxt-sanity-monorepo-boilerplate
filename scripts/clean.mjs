/**
 * Brings the repo back to a freshly cloned state by deleting the generated folders
 * and files listed below: dependencies, build output, caches and logs.
 * Zero dependencies, so it also works with no `node_modules` installed.
 *
 * Usage: `pnpm clean [--lockfile]`
 *
 * Deleted, in the root and in every folder of `apps/` and `packages/`:
 * - Dependencies: `node_modules`
 * - Nuxt and Nitro: `.nuxt`, `.output`, `.nitro`, `.data`, `.cache`
 * - Sanity Studio: `.sanity`, `dist`
 * - Tools: `.turbo`, `coverage`, `logs`, `*.tsbuildinfo`, `*.log`
 * - `pnpm-lock.yaml`, only with `--lockfile` (it is tracked: expect a git diff)
 *
 * Never deleted: `.env` files (local config, not generated) and the `scripts`
 * folder. A target that holds a file tracked by git is skipped with a warning
 * (`git ls-files` decides; without git, only the name list protects the repo).
 * Run `pnpm install` afterwards.
 */
import { execFileSync } from 'node:child_process';
import { access, readdir, rm } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';


const SCRIPT_PATH = fileURLToPath(import.meta.url);
const ROOT = resolve(dirname(SCRIPT_PATH), '..');
const WORKSPACES = ['apps', 'packages'];
const DIRECTORIES = [
  'node_modules',
  '.nuxt',
  '.output',
  '.nitro',
  '.data',
  '.cache',
  '.sanity',
  '.turbo',
  'dist',
  'coverage',
  'logs',
];
const FILE_PATTERN = /\.(tsbuildinfo|log)$/;


/**
 * Lists the folders that hold generated files: the root and each app and package.
 * @returns Absolute paths.
 */
const getProjects = async () =>
{
  const projects = [ROOT];

  for (const workspace of WORKSPACES)
  {
    const entries = await readdir(join(ROOT, workspace), { withFileTypes: true })
      .catch(() => []);

    for (const entry of entries)
    {
      if (entry.isDirectory()) projects.push(join(ROOT, workspace, entry.name));
    }
  }

  return projects;
};

/**
 * Lists everything to delete in a project that exists on disk.
 * @param project Absolute path of the project folder.
 * @returns Absolute paths.
 */
const getTargets = async project =>
{
  const entries = await readdir(project, { withFileTypes: true });

  return entries
    .filter(entry => entry.isDirectory()
      ? DIRECTORIES.includes(entry.name)
      : FILE_PATTERN.test(entry.name))
    .map(entry => join(project, entry.name));
};

/**
 * Lists the files tracked by git, relative to the root and with `/` separators.
 * @returns The paths, or `null` when git is missing or this is not a git repo.
 */
const getTrackedFiles = () =>
{
  try
  {
    const options = { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
    execFileSync('git', ['rev-parse', '--is-inside-work-tree'], options);
    return execFileSync('git', ['ls-files', '-z'], options).split('\0').filter(Boolean);
  }
  catch
  {
    return null;
  }
};

/**
 * Whether a path is the script itself or one of its parent folders.
 * @param target Absolute path.
 */
const isScriptPath = target => SCRIPT_PATH === target || SCRIPT_PATH.startsWith(target + sep);


const targets = [];

for (const project of await getProjects()) targets.push(...await getTargets(project));
const lockfile = join(ROOT, 'pnpm-lock.yaml');
const hasLockfile = await access(lockfile).then(() => true, () => false);
if (hasLockfile && process.argv.includes('--lockfile')) targets.push(lockfile);

const tracked = getTrackedFiles();
if (!tracked) console.log('git not available: skipping the tracked files check');

let removed = 0;
let skipped = 0;
let failed = 0;

for (const target of targets.filter(target => !isScriptPath(target)))
{
  const path = relative(ROOT, target);
  const gitPath = path.split(sep).join('/');
  const held = target === lockfile
    ? []
    : tracked?.filter(file => file === gitPath || file.startsWith(gitPath + '/')) ?? [];

  if (held.length)
  {
    const list = held.slice(0, 3).join(', ') + (held.length > 3 ? ', ...' : '');
    console.warn(`skipped ${path}: holds ${held.length} tracked file(s): ${list}`);
    skipped++;
    continue;
  }

  try
  {
    // `force` ignores a path that vanished since the scan; on Windows, antivirus, the search
    // indexer or a running dev server often fail a delete with EBUSY or EPERM for a moment:
    await rm(target, { recursive: true, force: true, maxRetries: 3 });
    console.log(`removed ${path}`);
    removed++;
  }
  catch (error)
  {
    console.error(`failed  ${path}: ${error.message}`);
    failed++;
  }
}

console.log(`Cleaned ${removed} paths, ${skipped} skipped, ${failed} failed.`);
if (failed) process.exitCode = 1;
