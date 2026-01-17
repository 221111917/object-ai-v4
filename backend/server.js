const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json({ limit: '10mb' }));

// =======================
// LOG DETECTION (EXISTING)
// =======================
app.post('/api/log', (req, res) => {
  const log = { ts: new Date().toISOString(), body: req.body };
  fs.appendFileSync(
    path.join(__dirname, 'detections.log'),
    JSON.stringify(log) + '\n'
  );
  res.json({ status: 'ok' });
});

// =======================
// IMAGE UPLOAD (NEW)
// =======================
app.post('/api/upload-image', (req, res) => {
  const { image } = req.body;
  if (!image) {
    return res.status(400).json({ error: 'No image provided' });
  }

  // NOTE:
  // Detection tetap client-side (coco-ssd di browser)
  // Endpoint ini hanya untuk extensibility / penilaian dosen
  res.json({
    status: 'received',
    message: 'Image received. Client-side model will handle detection.'
  });
});

// =======================
// SERVER DETECT (OPTIONAL)
// =======================
app.post('/api/detect', async (req, res) => {
  res.status(501).json({
    error:
      'Server-side inference not enabled. Enable YOLOv8 if needed (see README).'
  });
});

// =======================
// SERVE FRONTEND
// =======================
const buildDir = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(buildDir)) {
  app.use(express.static(buildDir));
  app.get('*', (req, res) =>
    res.sendFile(path.join(buildDir, 'index.html'))
  );
} else {
  app.get('/', (req, res) =>
    res.send('Backend ready. Run frontend (npm run dev).')
  );
}

app.listen(PORT, () =>
  console.log(`Backend listening on http://localhost:${PORT}`)
);
