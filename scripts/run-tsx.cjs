const path = require('node:path');
const { spawn } = require('node:child_process');

const projectRoot = path.resolve(__dirname, '..');
const userInfoShim = path.join(__dirname, 'tsx-userinfo-fallback.cjs');
const tsxCli = path.join(projectRoot, 'node_modules', 'tsx', 'dist', 'cli.mjs');
const nodeOptions = process.env.NODE_OPTIONS || '';
const shimOption = `--require="${userInfoShim.replace(/\\/g, '/')}"`;

const child = spawn(process.execPath, [tsxCli, ...process.argv.slice(2)], {
  cwd: projectRoot,
  env: { ...process.env, NODE_OPTIONS: `${nodeOptions} ${shimOption}`.trim() },
  stdio: 'inherit',
});

child.on('error', (error) => {
  console.error('Server TypeScript gagal dijalankan:', error.message);
  process.exitCode = 1;
});

child.on('exit', (code, signal) => {
  process.exitCode = code ?? (signal ? 1 : 0);
});
