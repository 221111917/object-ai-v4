import React, { useRef, useState, useEffect } from 'react';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';
import { MotionConfig } from 'framer-motion';
import { Camera, CameraOff, Zap, Image as ImageIcon } from 'lucide-react';

function formatCount(n){ return n === 0 ? '—' : n; }

export default function App(){
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  const [model, setModel] = useState(null);
  const [running, setRunning] = useState(false);
  const [objects, setObjects] = useState([]);
  const [fps, setFps] = useState(0);

  const [mode, setMode] = useState('client');
  const [threshold, setThreshold] = useState(0.45);
  const [sensitivity, setSensitivity] = useState('medium');
  const [source, setSource] = useState('camera'); // camera | image

  // =====================
  // LOAD MODEL
  // =====================
  useEffect(()=>{
    cocoSsd.load().then(setModel);
    clearCanvas(); // initial idle frame
  },[]);

  // =====================
  // CAMERA LOOP
  // =====================
  useEffect(()=>{
    let last = performance.now();

    async function loop(){
      if(!model || !running || source !== 'camera') return;

      const video = videoRef.current;
      if(video && video.readyState === 4){
        const preds = await model.detect(video);
        handlePredictions(preds, video);
      }

      const now = performance.now();
      setFps(Math.round(1000 / (now - last)));
      last = now;

      rafRef.current = requestAnimationFrame(loop);
    }

    if(running) loop();
    return ()=> cancelAnimationFrame(rafRef.current);
  }, [model, running, threshold, sensitivity, source]);

  // =====================
  // CORE SEMANTIC LOGIC (HYBRID)
  // =====================
  function handlePredictions(preds, src){
    const confidenceFiltered = preds.filter(p => p.score >= threshold);

    const srcW = src.videoWidth || src.width;
    const srcH = src.videoHeight || src.height;
    const srcArea = srcW * srcH;

    let semanticFiltered = [];

    if(sensitivity === 'low'){
      let best = null;
      let bestScore = 0;

      confidenceFiltered.forEach(p=>{
        const [, , w, h] = p.bbox;
        const areaScore = (w * h) / srcArea;
        const importance = areaScore * p.score;

        if(importance > bestScore){
          bestScore = importance;
          best = p;
        }
      });

      semanticFiltered = best ? [best] : [];
    }
    else if(sensitivity === 'medium'){
      semanticFiltered = confidenceFiltered
        .map(p=>{
          const [, , w, h] = p.bbox;
          const areaScore = (w * h) / srcArea;
          return { ...p, importance: areaScore * p.score };
        })
        .sort((a,b)=> b.importance - a.importance)
        .slice(0,3);
    }
    else {
      semanticFiltered = confidenceFiltered;
    }

    draw(src, semanticFiltered);

    setObjects(
      semanticFiltered.map(p=>({
        class: p.class,
        score: p.score
      }))
    );

    fetch('/api/log', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({
        predictions: semanticFiltered,
        source,
        mode,
        sensitivity
      })
    }).catch(()=>{});
  }

  // =====================
  // DRAW (FIXED ASPECT RATIO)
  // =====================
  function draw(src, predictions){
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const srcW = src.videoWidth || src.width;
    const srcH = src.videoHeight || src.height;

    const wrap = canvas.parentElement;
    const maxW = wrap.clientWidth;
    const maxH = wrap.clientHeight;

    const scale = Math.min(maxW / srcW, maxH / srcH);

    const drawW = srcW * scale;
    const drawH = srcH * scale;

    const offsetX = (maxW - drawW) / 2;
    const offsetY = (maxH - drawH) / 2;

    canvas.width = maxW;
    canvas.height = maxH;

    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#e5e7eb'; // background gray
    ctx.fillRect(0,0,canvas.width,canvas.height);

    ctx.drawImage(src, offsetX, offsetY, drawW, drawH);

    ctx.font = '600 14px "Plus Jakarta Sans", Inter';

    predictions.forEach(p=>{
      const [x,y,w,h] = p.bbox;

      const drawX = offsetX + x * scale;
      const drawY = offsetY + y * scale;
      const drawWb = w * scale;
      const drawHb = h * scale;

      ctx.strokeStyle = 'rgba(75,85,99,0.95)';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, drawWb, drawHb);

      const label = `${p.class} ${(p.score*100).toFixed(0)}%`;
      const textW = ctx.measureText(label).width + 14;

      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillRect(drawX, Math.max(0,drawY-24), textW, 22);
      ctx.fillStyle = '#111827';
      ctx.fillText(label, drawX+7, Math.max(14,drawY-8));
    });
  }

  // =====================
  // IDLE CANVAS (GRAY)
  // =====================
  function clearCanvas(){
    const canvas = canvasRef.current;
    if(!canvas) return;

    const ctx = canvas.getContext('2d');
    const wrap = canvas.parentElement;
    canvas.width = wrap.clientWidth || 640;
    canvas.height = wrap.clientHeight || 480;

    ctx.fillStyle = '#e5e7eb'; // gray-200
    ctx.fillRect(0,0,canvas.width,canvas.height);
  }

  // =====================
  // CAMERA CONTROL
  // =====================
  async function startCamera(){
    stopCamera();

    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    videoRef.current.srcObject = stream;
    await videoRef.current.play();

    setSource('camera');
    setRunning(true);
    setObjects([]);
  }

  function stopCamera(){
    setRunning(false);

    const stream = videoRef.current?.srcObject;
    if(stream) stream.getTracks().forEach(t=>t.stop());
    if(videoRef.current) videoRef.current.srcObject = null;

    clearCanvas(); // IMPORTANT: reset to gray
  }

  // =====================
  // IMAGE UPLOAD
  // =====================
  function handleImageUpload(e){
    const file = e.target.files[0];
    if(!file || !model) return;

    stopCamera();
    setRunning(false);
    setSource('image');
    setObjects([]);

    const img = new Image();
    img.onload = async ()=>{
      const preds = await model.detect(img);
      handlePredictions(preds, img);
    };
    img.src = URL.createObjectURL(file);
  }

  // =====================
  // BACK TO CAMERA
  // =====================
  function backToCamera(){
    stopCamera();
    setSource('camera');
    setRunning(false);
    setObjects([]);
    clearCanvas();
  }

  // =====================
  // SNAPSHOT
  // =====================
  function takeSnapshot(){
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/png');
    a.download = 'snapshot.png';
    a.click();
  }

  // =====================
  // UI
  // =====================
  return (
    <MotionConfig transition={{duration:0.35}}>
      <div className="app">

        <header className="header">
          <div className="brand">
            <Zap size={22}/> <div className="title">ObjectAI</div>
          </div>
          <div className="actions">
            FPS <strong>{fps}</strong> • Objects <strong>{formatCount(objects.length)}</strong>
          </div>
        </header>

        <main className="main">
          <section className="viewer">
            <div className="videoWrap">

              {source === 'camera' && (
                <video ref={videoRef} className="video" muted playsInline />
              )}

              {!running && source === 'camera' && (
                <div className="onboard">
                  <h3>Welcome 👋</h3>
                  <p>
                    Cara penggunaan:
                    <br/>• Klik <strong>Start Camera</strong> untuk deteksi real-time
                    <br/>• Atau upload gambar untuk deteksi objek statis
                    <br/>• Atur confidence & sensitivity di panel kanan
                  </p>
                  <button className="cta" onClick={startCamera}>
                    <Camera size={16}/> Start Camera
                  </button>
                </div>
              )}

              <canvas ref={canvasRef} className="overlay"/>
            </div>
          </section>

          <aside className="side">
            <div className="card">
              <h4>Controls</h4>

              <div className="controlRow">
                <label>Mode</label>
                <div className="seg">
                  <button className={`seg-btn ${mode==='client'?'active':''}`} onClick={()=>setMode('client')}>Client</button>
                  <button className={`seg-btn ${mode==='server'?'active':''}`} onClick={()=>setMode('server')}>Server</button>
                </div>
              </div>

              <div className="controlRow">
                <label>Confidence</label>
                <input type="range" min="0" max="1" step="0.01" value={threshold} onChange={e=>setThreshold(+e.target.value)} />
                <div className="tiny">{Math.round(threshold*100)}%</div>
              </div>

              <div className="controlRow">
                <label>Sensitivity</label>
                <div className="seg">
                  {['low','medium','high'].map(s=>(
                    <button key={s} className={`seg-btn ${sensitivity===s?'active':''}`} onClick={()=>setSensitivity(s)}>
                      {s.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="row">
                {source === 'image' && (
                  <button className="btn" onClick={backToCamera}>
                    <Camera size={16}/> Back to Camera
                  </button>
                )}
                {source === 'camera' && !running && (
                  <button className="btn" onClick={startCamera}>
                    <Camera size={16}/> Start Camera
                  </button>
                )}
                {running && (
                  <button className="btn ghost" onClick={stopCamera}>
                    <CameraOff size={16}/> Stop Camera
                  </button>
                )}
              </div>

              <div className="row">
                <label className="btn ghost upload">
                  <ImageIcon size={16}/> Upload Image
                  <input type="file" hidden accept="image/*" onChange={handleImageUpload}/>
                </label>

                <button className="btn" onClick={takeSnapshot}>
                  Snapshot
                </button>
              </div>
            </div>

            <div className="card">
              <h4>Detected</h4>
              <ul className="list">
                {objects.length === 0 && <li className="muted">No objects detected</li>}
                {objects.map((o,i)=>(
                  <li key={i}>
                    <strong>{o.class}</strong>
                    <span>{Math.round(o.score*100)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </main>

        <footer className="footer">
          ObjectAI • Professional Build
        </footer>
      </div>
    </MotionConfig>
  );
}
