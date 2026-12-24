import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RELEASE_TYPES = new Set(['patch', 'minor', 'major']);
const ROOT_DIR = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PACKAGE_JSON_PATH = resolve(ROOT_DIR, 'package.json');
const PACKAGE_LOCK_PATH = resolve(ROOT_DIR, 'package-lock.json');
const NPM_COMMAND = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function run(command, args, options = {}) {
  const { inherit = false } = options;

  try {
    return execFileSync(command, args, {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      stdio: inherit ? 'inherit' : ['ignore', 'pipe', 'pipe'],
    });
  } catch (error) {
    const stderr =
      typeof error === 'object' && error !== null && 'stderr' in error && error.stderr !== undefined
        ? String(error.stderr).trim()
        : '';

    throw new Error(stderr === '' ? `Command failed: ${command} ${args.join(' ')}` : stderr, {
      cause: error,
    });
  }
}

function git(args, options) {
  return run('git', args, options);
}

function readVersion() {
  const packageJson = JSON.parse(readFileSync(PACKAGE_JSON_PATH, 'utf8'));

  if (typeof packageJson.version !== 'string') {
    throw new Error('package.json does not contain a valid version field');
  }

  return packageJson.version;
}

function ensureCleanWorkingTree() {
  const status = git(['status', '--porcelain']).trim();

  if (status !== '') {
    throw new Error('Working tree is not clean. Commit or stash changes before releasing.');
  }
}

function ensureMainBranch() {
  const branch = git(['branch', '--show-current']).trim();

  if (branch !== 'main') {
    throw new Error(
      `Releases must be created from main (current branch: ${branch || 'detached'}).`,
    );
  }
}

function ensureSyncedWithOrigin() {
  git(['fetch', 'origin', 'main']);

  const localHead = git(['rev-parse', 'HEAD']).trim();
  const remoteHead = git(['rev-parse', 'origin/main']).trim();

  if (localHead !== remoteHead) {
    throw new Error('Local main is not in sync with origin/main. Pull or push before releasing.');
  }
}

function createRelease(releaseType) {
  if (!RELEASE_TYPES.has(releaseType)) {
    throw new Error('Usage: npm run release:<patch|minor|major>');
  }

  ensureCleanWorkingTree();
  ensureMainBranch();
  ensureSyncedWithOrigin();

  console.info('Running npm run verify...');
  run(NPM_COMMAND, ['run', 'verify'], { inherit: true });

  const previousVersion = readVersion();
  run(NPM_COMMAND, ['version', releaseType, '--no-git-tag-version'], { inherit: true });

  const nextVersion = readVersion();
  const tag = `v${nextVersion}`;

  if (git(['tag', '--list', tag]).trim() !== '') {
    throw new Error(`Tag ${tag} already exists.`);
  }

  const filesToStage = ['package.json'];

  if (existsSync(PACKAGE_LOCK_PATH)) {
    filesToStage.push('package-lock.json');
  }

  git(['add', ...filesToStage]);
  git(['commit', '-m', `chore(release): bump version to ${nextVersion}`]);
  git(['tag', '-a', tag, '-m', `chore(release): ${tag}`]);

  console.info(`Pushing main and ${tag}...`);
  git(['push', '--atomic', 'origin', 'main', `refs/tags/${tag}`], { inherit: true });

  console.info(`Released ${tag} (${previousVersion} -> ${nextVersion})`);
}

const releaseType = process.argv[2] ?? '';

try {
  createRelease(releaseType);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Release failed: ${message}`);
  process.exit(1);
}
