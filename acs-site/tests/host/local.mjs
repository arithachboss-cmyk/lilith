// Runs the host check against this project's own preview server. It proves the
// checker works and that the preview server follows the rules the host is held
// to. It says nothing about the production host.
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../e2e/server.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const server = await startServer(join(here, '..', '..'));
const run = spawnSync(process.execPath, [join(here, 'check.mjs'), server.base], { stdio: 'inherit' });
server.stop();
process.exit(run.status ?? 1);
