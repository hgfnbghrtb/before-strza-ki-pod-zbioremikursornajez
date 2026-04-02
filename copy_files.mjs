import fs from 'fs';
import path from 'path';

const repoDir = './repo';
const srcDir = './src';

const files = fs.readdirSync(repoDir);
for (const file of files) {
  if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.css')) {
    if (file !== 'vite.config.ts') {
      fs.copyFileSync(path.join(repoDir, file), path.join(srcDir, file));
      console.log(`Copied ${file} to /src`);
    }
  }
}
