import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = join(root, 'src', 'district-image');
const targetDir = join(root, 'public', 'district-image');

if (!existsSync(sourceDir)) {
  console.error(`Kaynak klasor bulunamadi: ${sourceDir}`);
  process.exit(1);
}

mkdirSync(targetDir, { recursive: true });
cpSync(sourceDir, targetDir, { recursive: true });
console.log(`Ilce gorselleri kopyalandi: ${sourceDir} -> ${targetDir}`);
