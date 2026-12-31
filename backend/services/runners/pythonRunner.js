import os from 'node:os';
import path from 'node:path';

import {
  cleanupWorkspace,
  createTempWorkspace,
  formatRuntimeResult,
  missingCommandResult,
  pickAvailableCommand,
  runCommand,
  writeWorkspaceFile,
} from './systemRunner.js';

function pythonCandidates() {
  const homeDir = os.homedir();
  return process.platform === 'win32'
    ? [
        path.join(homeDir, 'AppData', 'Local', 'Programs', 'Python', 'Python312', 'python.exe'),
        path.join(homeDir, 'AppData', 'Local', 'Programs', 'Python', 'Python313', 'python.exe'),
        path.join(homeDir, 'AppData', 'Local', 'Programs', 'Python', 'Python311', 'python.exe'),
        'python3',
        'python',
      ]
    : ['python3', 'python'];
}

export async function runPython({ code, stdin = '' }) {
  const python = await pickAvailableCommand(pythonCandidates());
  if (!python) {
    return missingCommandResult('Python', 'Install python3 and ensure it is in PATH.');
  }

  const workspace = await createTempWorkspace('brainbox-python-');
  try {
    const sourceFile = await writeWorkspaceFile(workspace, 'main.py', code);
    const result = await runCommand(python, [sourceFile], { cwd: workspace, timeoutMs: 6000, input: stdin });
    return formatRuntimeResult(result);
  } finally {
    await cleanupWorkspace(workspace);
  }
}
