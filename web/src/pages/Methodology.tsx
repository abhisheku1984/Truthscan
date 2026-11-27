import { Link } from 'react-router-dom';
import { BookOpenCheck, CheckCircle2, Scale, ShieldAlert, XCircle } from 'lucide-react';

const dos = [
  'Label every action with its jurisdiction — a US FDA action is never presented as an Indian action.',
  'Separate action types: banned, restricted, recalled, withdrawn, not approved, quality alert, safety warning.',
  'Separate scope levels: product, variant, batch, ingredient, class-of-use.',
  'Group duplicate notices of one event (event groups) and never sum them as independent findings.',
  'Date everything: publication date, effective date, verification date, retrieval date.',
  'State plainly when evidence is insufficient: "Insufficient verified information is available to make this assessment."',
  'Keep medicine content strictly informational, with a standing referral to doctors and pharmacists.',
  'Keep experimental research (Quantum Lab) out of the product-safety decision path.',
];

const donts = [
  'Never invent regulatory bans, recalls, approvals or source references.',
  'Never generate an aggregate safety score — no regulator issues one.',
  'Never let a missing alert imply safety.',
  'Never let OCR output or user submissions publish without review.',
  'Never treat a batch-level recall as a product-line recall.',
  'Never advise on diagnosis, dosage, or starting/stopping medicines.',
  'Never claim quantum advantage without fair, reproducible comparison — and never as safety evidence.',
];

export function MethodologyPage() {
  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-3xl text-center">
        <span className="chip mx-auto bg-verify-50 text-verify-700">
          <BookOpenCheck className="h-3.5 w-3.5" /> Research desk discipline
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Methodology</h1>
        <p className="prose-ts mt-2">
          How TruthScan collects, structures and publishes product safety information — and the rules that override
          every design or growth instinct.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-3xl space-y-8">
        <section className="card px-8 py-8">
          <h2 className="font-display text-xl font-bold">1. The evidence pipeline</h2>
          <ol className="mt-4 space-y-3">
            {[
              'Sources are registered with jurisdiction, publisher, access method, licensing and check date (see the Source Register).',
              'Evidence records capture individual claims, each tied to a source document with its publication date.',
              'Regulatory actions summarise what a regulator actually did — typed, scoped, dated and status-tagged (active / proposed / superseded / resolved).',
              'Product reports combine identity records, label transcriptions and linked actions — computing data completeness and generating limitations.',
              'User submissions and OCR extractions enter a review queue; reviewers attach sources before anything is published; all changes are audit-logged.',
            ].map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-verify-100 font-display text-sm font-bold text-verify-800">
                  {i + 1}
                </span>
                <p className="prose-ts pt-1">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="card border-verify-200 px-8 py-8">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-verify-800">
            <CheckCircle2 className="h-5 w-5" /> What we do
          </h2>
          <ul className="mt-4 space-y-2.5">
            {dos.map((t) => (
              <li key={t} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-ink-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verify-600" /> {t}
              </li>
            ))}
          </ul>
        </section>

        <section className="card border-status-safety/25 px-8 py-8">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-status-safety">
            <XCircle className="h-5 w-5" /> What we never do
          </h2>
          <ul className="mt-4 space-y-2.5">
            {donts.map((t) => (
              <li key={t} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-ink-800">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-status-safety" /> {t}
              </li>
            ))}
          </ul>
        </section>

        <section className="card px-8 py-8">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <Scale className="h-5 w-5 text-verify-600" /> Data completeness score
          </h2>
          <p className="prose-ts mt-3">
            Each report carries a completeness score — a transparent checklist of what data exists (identity, barcode,
            label transcription, ingredient links, evidence, verification), not a judgement about the product. A 60%
            complete report is a call for more data, not a verdict of medium safety.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              ['Identity', '15%'], ['Variant', '10%'], ['Barcode', '15%'],
              ['Ingredient label', '25%'], ['Ingredient links', '15%'], ['Evidence + verification', '20%'],
            ].map(([k, w]) => (
              <div key={k} className="rounded-xl bg-surface px-4 py-3 text-center">
                <p className="text-xs font-semibold text-ink-600">{k}</p>
                <p className="font-display text-lg font-bold">{w}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="card px-8 py-8">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <ShieldAlert className="h-5 w-5 text-saffron-600" /> Medicine safeguards
          </h2>
          <p className="prose-ts mt-3">
            Medicine information is displayed with maximum conservatism: only verified official information about
            approvals, quality alerts and regulatory actions. TruthScan does not diagnose, prescribe, recommend dosage
            changes, recommend stopping treatment or suggest replacing prescribed medicines. For medical decisions,
            consult a qualified doctor or pharmacist.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/sources" className="btn-dark px-6 py-3 text-sm">Open the source register</Link>
            <Link to="/quantum" className="btn-ghost px-6 py-3 text-sm">Quantum Lab experiment note</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
