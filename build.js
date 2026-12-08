import { mkdir, copyFile } from 'node:fs/promises';
await mkdir('public', {recursive:true});
for(const file of ['index.html','dc-runtime.js','cookie-jar.js','cookie-jar.css','owner-access.js']) await copyFile(file, `public/${file}`);
