import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
const root = process.cwd();
const output = path.join(root, '.pages-assets', 'documents');
await fs.mkdir(output, { recursive: true });
const project = JSON.parse(await fs.readFile('src/generated/portfolio.json', 'utf8')).find(p => p.id === 'wenzhou-opc');
const partSize = 32 * 1024 * 1024;
const manifest = [];
for (const [index, document] of project.documents.entries()) {
  const source = path.join(root, 'public', decodeURIComponent(document.src));
  const stat = await fs.stat(source);
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(source)) hash.update(chunk);
  const handle = await fs.open(source, 'r');
  const parts = [];
  try {
    for (let position = 0, part = 0; position < stat.size; position += partSize, part++) {
      const buffer = Buffer.alloc(Math.min(partSize, stat.size - position));
      let read = 0;
      while (read < buffer.length) {
        const result = await handle.read(buffer, read, buffer.length - read, position + read);
        if (!result.bytesRead) throw Error('Unexpected end of PDF');
        read += result.bytesRead;
      }
      const name = `document-${index + 1}-${String(part + 1).padStart(2, '0')}.part`;
      await fs.writeFile(path.join(output, name), buffer);
      parts.push({ file: name, bytes: buffer.length, sha256: createHash('sha256').update(buffer).digest('hex') });
    }
  } finally { await handle.close(); }
  manifest.push({ name: document.name, target: `public${decodeURIComponent(document.src)}`, bytes: stat.size, sha256: hash.digest('hex'), parts });
  console.log(`${document.name}: ${parts.length} parts; original preserved.`);
}
await fs.writeFile(path.join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
