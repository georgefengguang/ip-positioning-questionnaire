import { cp, mkdir, rm } from 'node:fs/promises';

const files = ['index.html', 'ip定位诊断问卷.html', 'privacy.html'];
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await Promise.all(files.map((file) => cp(file, `dist/${file}`)));
