import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPLOAD_DIR = path.resolve(__dirname, 'public', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_EXTENSIONS = new Set([
  '.mp4',
  '.webm',
  '.mov',
  '.m4v',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
]);

async function startServer() {
  const app = express();
  const PORT = 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);

  // Serve uploaded product images & hero videos
  app.use('/uploads', express.static(UPLOAD_DIR));

  // Media upload endpoint for Admin (video hero / product photo) and Custom reference photos
  app.post(
    '/api/upload',
    express.raw({ type: 'application/octet-stream', limit: '45mb' }),
    (req, res) => {
      try {
        const rawName = String(req.headers['x-file-name'] || 'file');
        const ext = path.extname(rawName).toLowerCase();
        if (!ALLOWED_EXTENSIONS.has(ext)) {
          res.status(400).json({
            error: 'Format file tidak didukung. Gunakan MP4, WEBM, MOV, JPG, PNG, atau WEBP.',
          });
          return;
        }

        const kind = String(req.headers['x-upload-kind'] || 'media').replace(/[^a-z0-9_-]/gi, '');
        const bodyBuffer = Buffer.isBuffer(req.body) ? req.body : Buffer.from(req.body || '');
        if (!bodyBuffer || bodyBuffer.length === 0) {
          res.status(400).json({ error: 'File kosong atau gagal dibaca.' });
          return;
        }

        const isVideo = ['.mp4', '.webm', '.mov', '.m4v'].includes(ext);
        const maxSize = isVideo ? 45 * 1024 * 1024 : 8 * 1024 * 1024;
        if (bodyBuffer.length > maxSize) {
          res.status(413).json({
            error: isVideo
              ? 'Ukuran video melebihi batas 45 MB.'
              : 'Ukuran gambar melebihi batas 8 MB.',
          });
          return;
        }

        const safeBase = path
          .basename(rawName, ext)
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, '-')
          .slice(0, 32) || 'asset';
        const finalName = `${kind || 'media'}-${safeBase}-${Date.now()}${ext}`;
        const destPath = path.join(UPLOAD_DIR, finalName);

        fs.writeFileSync(destPath, bodyBuffer);

        res.json({
          url: `/uploads/${finalName}`,
          size: bodyBuffer.length,
          type: isVideo ? 'video' : 'image',
        });
      } catch (err) {
        console.error('Upload error:', err);
        res.status(500).json({ error: 'Gagal menyimpan file di server.' });
      }
    }
  );

  // Check list of uploaded files
  app.get('/api/uploads', (_req, res) => {
    try {
      const files = fs.readdirSync(UPLOAD_DIR).map((name) => ({
        name,
        url: `/uploads/${name}`,
      }));
      res.json({ files });
    } catch {
      res.json({ files: [] });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RieByYou server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
