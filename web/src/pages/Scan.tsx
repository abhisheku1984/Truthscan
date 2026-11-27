import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, CameraOff, Keyboard, Loader2, ScanLine, ShieldQuestion, X } from 'lucide-react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { api } from '../lib/api';

type BarcodeMatch = {
  product_slug: string;
  product_name: string;
  variant_name: string;
  code: string;
  match_confidence: string;
  match_note: string;
};

export function ScanPage() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [result, setResult] = useState<{ code: string; matches: BarcodeMatch[]; note: string } | null>(null);
  const [manual, setManual] = useState('');
  const [busy, setBusy] = useState(false);
  const controlsRef = useRef<{ stop: () => void } | null>(null);

  const lookup = async (code: string) => {
    setBusy(true);
    try {
      const r = await api.get<{ code: string; matches: BarcodeMatch[]; note: string }>(`/barcode/${encodeURIComponent(code)}`);
      setResult(r);
      stop();
    } finally {
      setBusy(false);
    }
  };

  const stop = () => {
    controlsRef.current?.stop();
    controlsRef.current = null;
    setScanning(false);
  };

  useEffect(() => () => stop(), []);

  const start = async () => {
    setCameraError(null);
    setResult(null);
    setScanning(true);
    try {
      const reader = new BrowserMultiFormatReader();
      const controls = await reader.decodeFromVideoDevice(undefined, videoRef.current!, (text) => {
        if (text) {
          const code = text.getText();
          lookup(code);
        }
      });
      controlsRef.current = controls as unknown as { stop: () => void };
    } catch (e) {
      setScanning(false);
      const msg = (e as Error).name === 'NotAllowedError'
        ? 'Camera permission was denied. Allow camera access in your browser, or use manual barcode entry below.'
        : 'No usable camera was found. Use manual barcode entry below — it works exactly the same way.';
      setCameraError(msg);
    }
  };

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-2xl text-center">
        <span className="chip mx-auto bg-verify-50 text-verify-700">
          <ScanLine className="h-3.5 w-3.5" /> Camera scanning with manual fallback
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Scan a product barcode</h1>
        <p className="prose-ts mt-2">
          Point your camera at the EAN/UPC barcode on the pack. A barcode identifies a pack — it never proves a
          product is safe or authentic.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-xl">
        <div className="card overflow-hidden">
          <div className="relative aspect-[4/3] bg-ink-950">
            <video ref={videoRef} className="h-full w-full object-cover" muted playsInline />
            {!scanning && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-ink-950/80 px-8 text-center">
                <Camera className="h-12 w-12 text-verify-400" />
                <p className="text-sm text-verify-100/80">Camera is off. Start scanning to activate it — your browser will ask for permission.</p>
                <button className="btn-primary px-6 py-3 text-sm" onClick={start}>
                  <ScanLine className="h-4 w-4" /> Start scanning
                </button>
              </div>
            )}
            {scanning && (
              <>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="h-40 w-64 rounded-2xl border-2 border-verify-400/80 shadow-[0_0_0_9999px_rgba(7,22,19,0.45)]" />
                </div>
                <button
                  className="absolute right-4 top-4 rounded-full bg-white/90 p-2.5 text-ink-900 hover:bg-white transition"
                  onClick={stop}
                  aria-label="Stop scanning"
                >
                  <X className="h-5 w-5" />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-ink-950/80 px-4 py-2 text-xs font-semibold text-verify-100">
                  <Loader2 className="mr-2 inline h-3.5 w-3.5 animate-spin" /> Looking for a barcode…
                </div>
              </>
            )}
          </div>

          <div className="px-6 py-6">
            {cameraError && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-status-quality/30 bg-status-quality/10 px-4 py-3">
                <CameraOff className="mt-0.5 h-5 w-5 shrink-0 text-status-quality" />
                <p className="text-sm leading-relaxed text-ink-800">{cameraError}</p>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-600">
              <Keyboard className="h-4 w-4" /> Manual entry (always available)
            </div>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (manual.trim()) lookup(manual.trim());
              }}
            >
              <input
                className="input"
                inputMode="numeric"
                placeholder="Type the number under the barcode…"
                value={manual}
                onChange={(e) => setManual(e.target.value)}
              />
              <button className="btn-dark shrink-0 px-6 py-2.5 text-sm" disabled={busy || !manual.trim()}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Look up'}
              </button>
            </form>
          </div>
        </div>

        {result && (
          <div className="card mt-8 animate-rise px-6 py-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Result for {result.code}</h2>
              <button className="btn-ghost p-2" onClick={() => setResult(null)} aria-label="Clear result">
                <X className="h-4 w-4" />
              </button>
            </div>

            {result.matches.length > 0 ? (
              <div className="mt-4 space-y-3">
                {result.matches.map((m) => (
                  <div key={`${m.product_slug}-${m.variant_name}`} className="rounded-2xl border border-line px-5 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display font-bold">{m.product_name}</h3>
                        <p className="text-xs text-ink-600">{m.variant_name}</p>
                      </div>
                      <span className={`chip ${m.match_confidence === 'high' ? 'bg-verify-100 text-verify-800' : 'bg-saffron-50 text-saffron-700'}`}>
                        {m.match_confidence === 'high' ? 'High confidence match' : 'Medium confidence'}
                      </span>
                    </div>
                    <p className="prose-ts mt-2 text-xs">{m.match_note}</p>
                    <Link to={`/product/${m.product_slug}`} className="btn-primary mt-3 inline-flex px-5 py-2.5 text-sm">
                      Open product report
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-line bg-surface px-5 py-4">
                <ShieldQuestion className="mt-0.5 h-6 w-6 shrink-0 text-ink-600" />
                <div>
                  <h3 className="font-display font-bold">Unknown barcode</h3>
                  <p className="prose-ts mt-1 text-sm">{result.note}</p>
                  <Link to="/search" className="btn-ghost mt-3 inline-flex px-5 py-2.5 text-sm">
                    Try manual product search
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
