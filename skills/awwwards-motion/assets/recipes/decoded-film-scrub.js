/*
 * decoded-film-scrub.js - scrub an H.264 clip by scroll with exact, instant frames.
 *
 * Why: a <video> seeked backwards is slow unless every frame is a keyframe, and clips from
 * video generators or screen-recorders usually have ONE keyframe. This decodes the whole clip
 * once in a Web Worker (mp4box.js demux + WebCodecs VideoDecoder), keeps every frame as a JPEG
 * blob, and draws any time `t` to a 2D canvas from a small ImageBitmap cache. Scroll up or down
 * costs the same, sub-frame positions are blended, and a frame that is not ready yet falls back
 * to the nearest one that is (never a blank canvas).
 *
 * Budget: ~25-40 KB per 1600x900 JPEG at q .9. 100 frames ~ 3-4 MB blobs in memory plus a
 * 60-bitmap cache (~345 MB decoded at 1600x900: lower BITMAP_CACHE or the size on phones).
 * Use it for clips of about 2-6 s (50-150 frames). Longer: split into clips and load lazily.
 *
 * Needs: Chrome/Edge/Safari 16.4+ (WebCodecs + OffscreenCanvas in workers) and an MP4 whose
 * codec is H.264 (avc1) or HEVC (hvc1/hev1) that the browser can decode. Serve the MP4 with CORS
 * (or same origin). Gate on `FilmScrub.supported()` and keep a poster + static fallback.
 * mp4box.js is loaded inside the worker: pin the version and self-host it in production.
 *
 * Usage:
 *   const film = FilmScrub.create({ width: 1600, height: 900, quality: 0.9,
 *     mp4boxUrl: '/vendor/mp4box.all.min.js', onFrame: () => requestPaint() });
 *   await film.load('b', '/media/clip-b.mp4');          // resolves when every frame is decoded
 *   film.draw(ctx, 'b', 1.37, x, y, w, h);              // time in seconds, clamped to the clip
 *   film.prefetch('b', 1.37, +1);                       // call each frame with the scroll direction
 *
 * Plain script (no module): exposes window.FilmScrub.
 */
(function (root) {
  'use strict';

  var MP4BOX_DEFAULT = 'https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js';
  var BITMAP_CACHE = 60;

  function clamp(v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return Math.min(b, Math.max(a, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(v, a, b) { return clamp((v - a) / (b - a)); }
  function smoothstep(t) { return t * t * (3 - 2 * t); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function supported() {
    return typeof VideoDecoder !== 'undefined' && typeof EncodedVideoChunk !== 'undefined' &&
      typeof OffscreenCanvas !== 'undefined' && typeof Worker !== 'undefined' &&
      typeof createImageBitmap === 'function';
  }

  /* ---------- worker: fetch, demux, decode, re-encode every frame as a JPEG blob ---------- */
  function workerMain() {
    var loaded = false;
    self.onmessage = function (e) {
      var d = e.data;
      run(d).catch(function (err) { self.postMessage({ key: d.key, error: String(err && err.message || err) }); });
    };

    async function run(d) {
      if (!loaded) { importScripts(d.mp4boxUrl); loaded = true; }
      var res = await fetch(d.url, { mode: 'cors' });
      if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + d.url);
      var buf = await res.arrayBuffer();
      buf.fileStart = 0;

      var file = MP4Box.createFile();
      var track = null, samples = [], description = null;
      var ready = new Promise(function (resolve, reject) {
        file.onError = reject;
        file.onReady = function (info) {
          track = info.videoTracks[0];
          if (!track) return reject(new Error('no video track'));
          var entry = file.getTrackById(track.id).mdia.minf.stbl.stsd.entries[0];
          var box = entry.avcC || entry.hvcC;
          if (!box) return reject(new Error('only H.264 (avcC) and HEVC (hvcC) are supported'));
          var stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
          box.write(stream);
          description = new Uint8Array(stream.buffer, 8); // skip the 8-byte box header
          file.setExtractionOptions(track.id, null, { nbSamples: Infinity });
          file.start();
          resolve();
        };
        file.onSamples = function (id, user, s) { for (var i = 0; i < s.length; i++) samples.push(s[i]); };
      });
      file.appendBuffer(buf);
      file.flush();
      await ready;
      // onSamples can fire synchronously inside flush(); give it a tick for the last batch
      await new Promise(function (r) { setTimeout(r, 0); });

      // B-frames make the first composition time (cts) non-zero: normalise so frame 0 is t=0
      var minCts = Infinity, maxEnd = 0;
      samples.forEach(function (s) { minCts = Math.min(minCts, s.cts); maxEnd = Math.max(maxEnd, s.cts + s.duration); });
      var fps = samples.length / ((maxEnd - minCts) / track.timescale);
      var W = d.width, H = d.height;
      var cv = new OffscreenCanvas(W, H), cx = cv.getContext('2d');
      var pending = [], count = 0, decodeErr = null;

      var decoder = new VideoDecoder({
        output: function (frame) {
          var i = Math.round(frame.timestamp / 1e6 * fps);
          cx.drawImage(frame, 0, 0, W, H);
          frame.close();
          pending.push(cv.convertToBlob({ type: 'image/jpeg', quality: d.quality }).then(function (blob) {
            count++;
            self.postMessage({ key: d.key, i: i, blob: blob });
          }));
          // convertToBlob snapshots the canvas at call time, so reusing one canvas is safe
        },
        error: function (err) { decodeErr = err; }
      });
      decoder.configure({
        codec: track.codec, codedWidth: track.video.width, codedHeight: track.video.height,
        description: description
      });
      for (var k = 0; k < samples.length; k++) {
        var s = samples[k];
        decoder.decode(new EncodedVideoChunk({
          type: s.is_sync ? 'key' : 'delta',
          timestamp: Math.round((s.cts - minCts) * 1e6 / s.timescale),
          duration: Math.round(s.duration * 1e6 / s.timescale),
          data: s.data
        }));
        if (decoder.decodeQueueSize > 30) await new Promise(function (r) { setTimeout(r, 0); });
      }
      await decoder.flush();
      await Promise.all(pending);
      if (decodeErr) throw decodeErr;
      self.postMessage({ key: d.key, done: true, frames: count, fps: fps, duration: samples.length / fps });
    }
  }

  /* ---------- main thread ---------- */
  function create(opts) {
    opts = opts || {};
    var cfg = {
      width: opts.width || 1600, height: opts.height || 900, quality: opts.quality || 0.9,
      mp4boxUrl: opts.mp4boxUrl || MP4BOX_DEFAULT, onFrame: opts.onFrame || function () {}
    };
    var worker = null;
    function abs(u) { return new URL(u, root.location.href).href; }
    var clips = {};          // key -> { blobs: [], frames, fps, duration, done, waiters }
    var bitmaps = new Map(); // "key:i" -> ImageBitmap (insertion order = LRU order)
    var inflight = {};       // "key:i" -> true while createImageBitmap runs

    function ensureWorker() {
      if (worker) return worker;
      var src = '(' + workerMain.toString() + ')()';
      worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      worker.onmessage = function (e) {
        var m = e.data, c = clips[m.key];
        if (!c) return;
        if (m.error) { c.waiters.forEach(function (w) { w.reject(new Error(m.error)); }); c.waiters = []; return; }
        if (m.blob) { c.blobs[m.i] = m.blob; c.count++; if (c.onProgress) c.onProgress(c.count); return; }
        if (m.done) {
          c.done = true; c.frames = c.blobs.length; c.fps = m.fps; c.duration = c.frames / m.fps;
          c.waiters.forEach(function (w) { w.resolve(summary(c)); }); c.waiters = [];
        }
      };
      return worker;
    }
    function summary(c) { return { frames: c.frames, fps: c.fps, duration: c.duration }; }

    function load(key, url, o) {
      if (!supported()) return Promise.reject(new Error('WebCodecs not supported'));
      var c = clips[key];
      if (c && c.done) return Promise.resolve(summary(c));
      return new Promise(function (resolve, reject) {
        if (!c) {
          c = clips[key] = { blobs: [], count: 0, frames: 0, fps: 25, duration: 0, done: false, waiters: [], onProgress: o && o.onProgress };
          // a Blob worker cannot resolve relative URLs: make both absolute here
          ensureWorker().postMessage({ key: key, url: abs(url), mp4boxUrl: abs(cfg.mp4boxUrl), width: cfg.width, height: cfg.height, quality: cfg.quality });
        }
        c.waiters.push({ resolve: resolve, reject: reject });
        if (o && o.timeoutMs) setTimeout(function () { reject(new Error('decode timeout')); }, o.timeoutMs);
      });
    }

    function frameIndex(c, t) { return clamp(t * c.fps, 0, Math.max(0, c.frames - 1)); }

    function bitmapFor(key, i) {
      var id = key + ':' + i, bm = bitmaps.get(id);
      if (bm) { bitmaps.delete(id); bitmaps.set(id, bm); return bm; }
      var c = clips[key];
      if (c && c.blobs[i] && !inflight[id]) {
        inflight[id] = true;
        createImageBitmap(c.blobs[i]).then(function (b) {
          inflight[id] = false; bitmaps.set(id, b);
          while (bitmaps.size > BITMAP_CACHE) {
            var oldest = bitmaps.keys().next().value; bitmaps.get(oldest).close(); bitmaps.delete(oldest);
          }
          cfg.onFrame();
        });
      }
      return null;
    }

    // best available bitmap for frame i: exact, else the nearest ready one (earlier first)
    function bestBitmap(key, i) {
      var b = bitmapFor(key, i);
      if (b) return b;
      for (var d = 1; d <= 12; d++) {
        var prev = bitmaps.get(key + ':' + (i - d)); if (prev) return prev;
        var next = bitmaps.get(key + ':' + (i + d)); if (next) return next;
      }
      return null;
    }

    function prefetch(key, t, dir) {
      var c = clips[key]; if (!c || !c.frames) return;
      var i = Math.round(frameIndex(c, t));
      var back = dir >= 0 ? 3 : 8, ahead = dir >= 0 ? 8 : 3;
      for (var k = -back; k <= ahead; k++) { var j = i + k; if (j >= 0 && j < c.frames) bitmapFor(key, j); }
    }

    // Draw clip `key` at time t (seconds) into rect x,y,w,h. Returns false when nothing could be drawn.
    function draw(ctx, key, t, x, y, w, h, alpha) {
      var c = clips[key]; if (!c || !c.frames) return false;
      var f = frameIndex(c, t), i0 = Math.floor(f), a = f - i0, i1 = Math.min(c.frames - 1, i0 + 1);
      var A = bestBitmap(key, i0); if (!A) return false;
      var prevAlpha = ctx.globalAlpha, base = alpha === undefined ? 1 : alpha;
      ctx.globalAlpha = base; ctx.drawImage(A, x, y, w, h);
      if (a > 0.002 && i1 !== i0) {
        var B = bitmapFor(key, i1);
        if (B) { ctx.globalAlpha = base * a; ctx.drawImage(B, x, y, w, h); }
      }
      ctx.globalAlpha = prevAlpha;
      return true;
    }

    function info(key) { var c = clips[key]; return c && c.done ? summary(c) : null; }

    function destroy() {
      if (worker) worker.terminate();
      bitmaps.forEach(function (b) { b.close(); });
      bitmaps.clear(); clips = {}; worker = null;
    }

    return { load: load, draw: draw, prefetch: prefetch, info: info, destroy: destroy };
  }

  /*
   * Hide a frame's left, right and bottom edges against a flat page colour (the clips' own stage
   * colour, measured, so the video edge vanishes). rect = {x,y,w,h}; feather in canvas px.
   * Fills solid bg outside the rect on those three sides. The top edge is left alone on purpose.
   */
  function feather(ctx, W, H, rect, bg, f) {
    var m = /^#([0-9a-f]{6})$/i.exec(bg);
    if (!m) throw new Error('feather: bg must be a #rrggbb colour');
    var rgb = parseInt(m[1].slice(0, 2), 16) + ',' + parseInt(m[1].slice(2, 4), 16) + ',' + parseInt(m[1].slice(4, 6), 16);
    function ramp(x0, y0, x1, y1, rx, ry, rw, rh) {
      var g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, 'rgba(' + rgb + ',1)');   // opaque at the frame edge
      g.addColorStop(1, 'rgba(' + rgb + ',0)');   // same hue, transparent: no grey fringe
      ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh);
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, Math.max(0, rect.x), H);                                       // left of frame
    ctx.fillRect(rect.x + rect.w, 0, Math.max(0, W - rect.x - rect.w), H);            // right of frame
    ctx.fillRect(rect.x, rect.y + rect.h, rect.w, Math.max(0, H - rect.y - rect.h));  // below frame
    ramp(rect.x, 0, rect.x + f, 0, rect.x, rect.y, f, rect.h);
    ramp(rect.x + rect.w, 0, rect.x + rect.w - f, 0, rect.x + rect.w - f, rect.y, f, rect.h);
    ramp(0, rect.y + rect.h, 0, rect.y + rect.h - f, rect.x, rect.y + rect.h - f, rect.w, f);
  }

  root.FilmScrub = {
    create: create, supported: supported, feather: feather,
    clamp: clamp, lerp: lerp, seg: seg, smoothstep: smoothstep,
    easeOutCubic: easeOutCubic, easeInOutCubic: easeInOutCubic
  };
})(typeof window !== 'undefined' ? window : self);
