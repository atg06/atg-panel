// Point the home directory at a temp folder so tests never touch your real ~/.atg-panel
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-test-'));
process.env.HOME = d;
process.env.USERPROFILE = d;
