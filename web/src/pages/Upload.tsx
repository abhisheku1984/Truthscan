import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, FileSearch, ImageUp, Loader2, ScanLine, ShieldQuestion, UploadCloud } from 'lucide-react';

type Extracted = {
  text: string;
  barcode: string | null;
  brandGuess: string | null;
  productGuess: string | null;
  ingredientSection: string | null;
  error?: string;
};

const BRAND_HINTS = [
  'Maggi', 'Parle', 'Britannia', 'Amul', 'MDH', 'Everest', "Haldiram's", 'Kissan', 'Cadbury', 'Nestlé', 'Nestle',
  'Dabur', 'Patanjali', 'Himalaya', 'Dettol', 'Nivea', 'Lakmé', 'Lakme', 'Pond\'s', 'Vaseline', 'Dove', 'Garnier',
  'Zantac', 'Crocin', 'Dolo', 'Combiflam', 'Disprin', 'Volini', 'Moov', 'Vicks', 'Eno', 'Gelusil', 'Digene', 'Horlicks', 'Ensure', 'Revital',
];

function analyse(text: string): Extracted {
  const flat = text.replace(/\s+/g, ' ');
  const barcodeMatch = flat.match(/\b(\d{12,14})\b/);
  const brand = BRAND_HINTS.find((b) => new RegExp(b.replace(/'/g, "'?"), 'i').test(flat)) ?? null;

  const ingIdx = flat.toLowerCase().indexOf('ingredient');
  let ingredientSection: string | null = null;
  if (ingIdx >= 0) {
    ingredientSection = flat.slice(ingIdx, ingIdx + 700).replace(/\s+/g, ' ').trim();
  }

  const nameMatch = flat.match(/([A-Z][A-Za-z'&.-]+(?:\s+[A-Z0-9][A-Za-z0-9'&.-]+){0,5})/);

  return {
    text,
    barcode: barcodeMatch ? barcodeMatch[1] : null,
    brandGuess: brand,
    productGuess: nameMatch ? nameMatch[1].slice(0, 80) : null,
    ingredientSection,
  };
}

export function UploadPage() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [extracted, setExtracted] = useState<Extracted | null>(null);

  const onFile = (f: File | null) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      setExtracted({ text: '', barcode: null, brandGuess: null, productGuess: null, ingredientSection: null, error: 'Please upload an image file (JPG or PNG) of the product pack.' });
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setExtracted(null);
  };

  const runOCR = async () => {
    if (!file) return;
    setBusy(true);
    setExtracted(null);
    try {
      // dynamic import keeps the OCR engine out of the initial bundle
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker('eng');
      const { data } = await worker.recognize(file);
      await worker.terminate();
      setExtracted(analyse(data.text ?? ''));
    } catch (e) {
      setExtracted({
        text: '',
        barcode: null,
        brandGuess: null,
        productGuess: null,
        ingredientSection: null,
        error: `OCR could not run (${(e as Error).message}). This can happen offline, since the OCR engine downloads its language data on first use. You can still search manually.`,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-2xl text-center">
        <span className="chip mx-auto bg-saffron-50 text-saffron-700">
          <FileSearch className="h-3.5 w-3.5" /> OCR-assisted identification
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Upload a product photo</h1>
        <p className="prose-ts mt-2">
          We extract text from the pack (brand, product name, barcode, ingredient panel) so you can jump straight to
          the right record. <strong>OCR output is unverified</strong> — always confirm against the pack itself.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-4xl gap-8 lg:grid-cols-2">
        <div>
          <div
            className="card flex min-h-[18rem] cursor-pointer flex-col items-center justify-center border-2 border-dashed border-line-strong px-8 py-10 text-center transition hover:border-verify-400 hover:bg-verify-50/30"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              onFile(e.dataTransfer.files?.[0] ?? null);
            }}
          >
            {preview ? (
              <img src={preview} alt="Product upload preview" className="max-h-64 rounded-2xl object-contain shadow-card" />
            ) : (
              <>
                <UploadCloud className="h-12 w-12 text-verify-500" />
                <p className="mt-4 font-display font-bold">Drop a photo here, or click to browse</p>
                <p className="prose-ts mt-1 text-xs">JPG or PNG · front of pack with the label visible works best</p>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            />
          </div>

          <button className="btn-primary mt-4 w-full py-3 text-sm" onClick={runOCR} disabled={!file || busy}>
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Reading the label…
              </>
            ) : (
              <>
                <ImageUp className="h-4 w-4" /> Extract text with OCR
              </>
            )}
          </button>

          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-status-quality/30 bg-status-quality/10 px-5 py-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-status-quality" />
            <p className="text-xs leading-relaxed text-ink-800">
              <strong>Unverified input:</strong> text extracted by OCR is a convenience hint, not verified product
              information. TruthScan never publishes OCR output as fact — corrections go through the review queue.
            </p>
          </div>
        </div>

        <div>
          {busy && (
            <div className="card flex flex-col items-center gap-3 px-6 py-16">
              <Loader2 className="h-8 w-8 animate-spin text-verify-600" />
              <p className="text-sm font-medium text-ink-600">Running on-device OCR…</p>
            </div>
          )}

          {!busy && !extracted && (
            <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
              <ShieldQuestion className="h-10 w-10 text-ink-600/40" />
              <p className="prose-ts text-sm">Extracted details will appear here after OCR.</p>
            </div>
          )}

          {!busy && extracted?.error && (
            <div className="card border-status-safety/25 px-6 py-6">
              <h3 className="font-display font-bold text-status-safety">OCR could not complete</h3>
              <p className="prose-ts mt-2 text-sm">{extracted.error}</p>
              <button className="btn-ghost mt-4 px-5 py-2.5 text-sm" onClick={() => navigate('/search')}>
                Go to manual search
              </button>
            </div>
          )}

          {!busy && extracted && !extracted.error && (
            <div className="card animate-rise px-6 py-6">
              <h3 className="font-display text-lg font-bold">Extracted from your photo</h3>
              <div className="mt-4 space-y-3">
                <Row label="Barcode found" value={extracted.barcode} action={extracted.barcode ? () => navigate(`/scan`) : null} actionLabel="Scan page" />
                <Row label="Possible brand" value={extracted.brandGuess} action={extracted.brandGuess ? () => navigate(`/search?q=${encodeURIComponent(extracted.brandGuess!)}`) : null} actionLabel="Search" />
                <Row label="Possible product text" value={extracted.productGuess} action={extracted.productGuess ? () => navigate(`/search?q=${encodeURIComponent(extracted.productGuess!)}`) : null} actionLabel="Search" />
              </div>

              {extracted.ingredientSection && (
                <div className="mt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-600">Ingredient panel (raw OCR)</p>
                  <p className="mt-2 max-h-40 overflow-y-auto rounded-xl bg-surface px-4 py-3 text-xs leading-relaxed text-ink-800">
                    {extracted.ingredientSection}
                  </p>
                </div>
              )}

              <details className="mt-4">
                <summary className="cursor-pointer text-xs font-semibold text-verify-700">View full raw OCR text</summary>
                <pre className="mt-2 max-h-52 overflow-y-auto whitespace-pre-wrap rounded-xl bg-surface px-4 py-3 text-[11px] text-ink-700">
                  {extracted.text}
                </pre>
              </details>

              <div className="mt-5 rounded-xl border border-line bg-surface-sunken px-4 py-3 text-[11px] leading-relaxed text-ink-700">
                <strong>Next step:</strong> confirm each field against the physical pack, then search TruthScan. If a
                product record needs correction, submit it from your account — reviewers verify before publishing.
              </div>
            </div>
          )}

          <div className="card mt-6 px-6 py-5">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold">
              <ScanLine className="h-4 w-4 text-verify-600" /> Prefer the barcode?
            </h3>
            <p className="prose-ts mt-1.5 text-xs">
              The fastest identification is the barcode on the pack — camera scanning works even when OCR struggles.
            </p>
            <button className="btn-ghost mt-3 w-full py-2.5 text-sm" onClick={() => navigate('/scan')}>
              Open barcode scanner
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, action, actionLabel }: { label: string; value: string | null; action: (() => void) | null; actionLabel: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-4 py-3">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-ink-600">{label}</p>
        <p className="truncate text-sm font-semibold text-ink-900">{value ?? '— not detected —'}</p>
      </div>
      {action && value && (
        <button className="btn-primary shrink-0 px-4 py-2 text-xs" onClick={action}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
