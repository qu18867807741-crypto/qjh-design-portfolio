import fs from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import path from 'node:path';
const root = process.cwd();
const directory = path.resolve(root, '.pages-assets', 'documents');
const allowed = path.resolve(root, 'public', 'portfolio', 'wenzhou-opc') + path.sep;
const manifest = JSON.parse(await fs.readFile(path.join(directory, 'manifest.json'), 'utf8'));
async function checksum(file) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}
for (const document of manifest) {
  const target = path.resolve(root, document.target);
  if (!target.startsWith(allowed) || path.extname(target) !== '.pdf') throw Error('Invalid PDF output path');
  if (await fs.stat(target).then(stat => stat.size === document.bytes).catch(() => false)) {
    if (await checksum(target) === document.sha256) { console.log(`Verified ${document.name}`); continue; }
  }
  await fs.mkdir(path.dirname(target), { recursive: true });
  const temporary = target + '.restoring';
  const output = createWriteStream(temporary);
  const complete = once(output, 'finish');
  for (const part of document.parts) {
    if (path.basename(part.file) !== part.file) throw Error('Invalid PDF part path');
    const source = path.join(directory, part.file);
    if ((await fs.stat(source)).size !== part.bytes || await checksum(source) !== part.sha256) throw Error(`Invalid PDF part: ${part.file}`);
    for await (const chunk of createReadStream(source)) {
      if (!output.write(chunk)) await once(output, 'drain');
    }
  }
  output.end();
  await complete;
  if ((await fs.stat(temporary)).size !== document.bytes || await checksum(temporary) !== document.sha256) throw Error(`PDF checksum mismatch: ${document.name}`);
  await fs.rename(temporary, target);
  console.log(`Restored ${document.name}`);
}
