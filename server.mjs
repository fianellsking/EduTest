// Local static preview for EduBio.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { extname } from 'node:path';

const port = Number(process.env.PORT || 5501);
const hosts = new Set([`localhost:${port}`, `127.0.0.1:${port}`]);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.mjs': 'text/javascript; charset=utf-8'
};

// Only serve application files, never backups, server scripts or credentials.
const pages = new Set([
  'index.html','login.css','login.js','login-ui.js','home.html','home.css','home.js',
  'lesson_detail.html','lesson_detail.css','lesson_detail.js','slides.js','slides.css','theme.css','firebase_app.js',
  'assets/pdfjs/pdf.min.mjs','assets/pdfjs/pdf.worker.min.mjs',
  'chat_module.js','lesson_content.js','bio_bot.js','study_notes.js','daily_quiz.js','taxonomy_questions.js',
  'games.html','games.css','games.js','games_data.js','games_logic.js','game_account.js','reef.js',
  'detective.js','wildlife.js','gallery.html','gallery.css','gallery.js','gallery_store.js'
]);

export const server = createServer(async (req, res) => {
  if (!hosts.has(req.headers.host)) return res.writeHead(403).end();
  const path = req.url.split('?')[0];
  const file = path === '/' ? 'index.html' : path.slice(1);
  const material = /^assets\/slides\/(0[1-9]|1[0-6])(?:\.pdf|(?:-\d{1,3})?\.webp)$/.test(file);
  if (!['GET','HEAD'].includes(req.method) ||
      !(pages.has(file) || material || /^assets\/[a-z0-9_-]+\.(css|webp|svg|woff2)$/i.test(file))) {
    return res.writeHead(404).end();
  }
  try {
    if (material && file.endsWith('.pdf')) {
      const url = new URL(file, import.meta.url);
      const { size } = await stat(url);
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      const start = range ? Number(range[1]) : 0;
      const end = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      if (start > end) return res.writeHead(416, { 'Content-Range': 'bytes */'+size }).end();
      if (range) res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
      res.writeHead(range ? 206 : 200, {
        'Content-Type':'application/pdf', 'Accept-Ranges':'bytes', 'Content-Length':end-start+1
      });
      if (req.method === 'HEAD') return res.end();
      const stream = createReadStream(url, { start, end });
      res.on('close', () => stream.destroy());
      return stream.on('error', () => res.destroy()).pipe(res);
    }
    const contents = await readFile(new URL(file, import.meta.url));
    res.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-cache' });
    res.end(contents);
  } catch { res.writeHead(404).end(); }
}).listen(port, '127.0.0.1', () => {
  console.log(`EduBio  http://localhost:${port}  (EduBio Bot)`);
});
