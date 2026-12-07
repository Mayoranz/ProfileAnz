import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = process.cwd();
const distHtmlPath = path.join(rootDir, 'dist', 'index.html');
const ssrEntryPath = path.join(rootDir, '.ssr-temp', 'entry-ssr.js');

const { render } = await import(pathToFileURL(ssrEntryPath).href);
const appHtml = render();

let html = fs.readFileSync(distHtmlPath, 'utf8');
if (!html.includes('<!--app-html-->')) {
  throw new Error('Could not find <!--app-html--> marker in dist/index.html');
}

html = html.replace('<!--app-html-->', () => appHtml);

fs.writeFileSync(distHtmlPath, html, 'utf8');
fs.rmSync(path.join(rootDir, '.ssr-temp'), { recursive: true, force: true });

console.log('Pre-rendered Hero HTML into dist/index.html cleanly.');
