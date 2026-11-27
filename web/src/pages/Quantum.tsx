import { useEffect, useState } from 'react';
import { AlertTriangle, Atom, CheckCircle2, Cpu, FlaskConical, Gauge, GitCompareArrows, Lock, Timer } from 'lucide-react';
import { api } from '../lib/api';
import { LoadingState } from '../components/States';

type QuantumResults = {
  experiment: string;
  problem: Record<string, unknown>;
  algorithm: Record<string, unknown>;
  baseline: Record<string, unknown>;
  results: {
    instance: string;
    n_items: number;
    budget: number;
    exact_objective: number;
    greedy_objective: number;
    qaoa_objective: number | null;
    qaoa_gap_to_exact_pct: number | null;
    greedy_gap_to_exact_pct: number | null;
    qubits: number;
    circuit_depth: number | null;
    shots: number;
    qaoa_runtime_s: number;
    seed: number;
  }[];
  metrics_summary: Record<string, unknown>;
  honest_conclusion: string;
  limitations: string[];
  reproducibility: Record<string, unknown>;
  executed_at: string;
};

export function QuantumPage() {
  const [status, setStatus] = useState<{ enabled: boolean; mode: string; disclaimer: string[] } | null>(null);
  const [results, setResults] = useState<QuantumResults | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    api.get<{ enabled: boolean; mode: string; disclaimer: string[] }>('/quantum/status').then(setStatus).catch(() => undefined);
    api
      .get<QuantumResults>('/quantum/results')
      .then(setResults)
      .catch(() => setMissing(true));
  }, []);

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-3xl text-center">
        <span className="chip mx-auto bg-violet-50 text-violet-700">
          <FlaskConical className="h-3.5 w-3.5" /> Experimental · simulated · never used for safety findings
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          TruthScan Quantum Lab
        </h1>
        <p className="prose-ts mt-2">
          A genuine hybrid classical-quantum experiment — QAOA on a simulator versus classical baselines — for
          evidence-review prioritisation under a fixed reviewer-hour budget.
        </p>
      </div>

      {/* hard guardrails */}
      <div className="mx-auto mt-8 grid max-w-4xl gap-4 sm:grid-cols-3">
        {[
          { icon: Lock, title: 'Isolated from safety path', desc: 'Quantum Lab can never create, change or remove a regulatory finding.' },
          { icon: Cpu, title: 'Simulator, not hardware', desc: 'Simulated circuits. Simulator execution is not execution on quantum hardware.' },
          { icon: AlertTriangle, title: 'No advantage claimed', desc: 'We expect classical solvers to win at this size — and we report that openly.' },
        ].map((c) => (
          <div key={c.title} className="card px-5 py-5">
            <c.icon className="h-5 w-5 text-violet-600" />
            <h3 className="mt-2.5 font-display text-sm font-bold">{c.title}</h3>
            <p className="prose-ts mt-1 text-xs">{c.desc}</p>
          </div>
        ))}
      </div>

      {status && !status.enabled && (
        <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-status-quality/30 bg-status-quality/10 px-6 py-4 text-sm text-ink-800">
          Quantum Lab is currently <strong>disabled by feature flag</strong> (<code>TRUTHSCAN_QUANTUM_ENABLED=0</code>).
          The core application is fully functional without it.
        </div>
      )}

      {missing && !results && (
        <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-line bg-surface px-6 py-4 text-sm text-ink-800">
          No saved experiment results yet. Run <code>python quantum/experiment.py</code> to produce{' '}
          <code>quantum/results/quantum_results.json</code> (documented in docs/05-quantum-lab-experiment.md).
        </div>
      )}

      {!results && !missing && <div className="mt-10"><LoadingState /></div>}

      {results && (
        <div className="mx-auto mt-10 max-w-4xl space-y-8">
          {/* problem */}
          <section className="card px-8 py-8">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <GitCompareArrows className="h-5 w-5 text-violet-600" /> Problem formulation
            </h2>
            <p className="prose-ts mt-3">
              <strong>Operational problem (not a safety score):</strong> given N evidence records awaiting review and a
              fixed reviewer-hour budget B, select a subset S maximising Σ<sub>i∈S</sub> w·x<sub>i</sub> subject to
              Σ<sub>i∈S</sub> cost<sub>i</sub> ≤ B — a 0-1 knapsack over <em>review-priority features</em> (evidence
              incompleteness, alert relevance, user demand, verification staleness), each feature defined, sourced and
              approved as an operational criterion.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-surface px-5 py-4">
                <p className="text-xs font-bold uppercase tracking-wider text-ink-600">Classical baselines</p>
                <p className="prose-ts mt-1 text-sm">{String(results.baseline.description ?? 'Greedy value/weight ranking + exact dynamic-programming optimum')}</p>
              </div>
              <div className="rounded-2xl bg-surface px-5 py-4">
                <p className="text-xs font-bold uppercase tracking-wider text-ink-600">Quantum method</p>
                <p className="prose-ts mt-1 text-sm">{String(results.algorithm.description ?? 'QAOA (p=1..2) on PennyLane default.qubit state-vector simulator')}</p>
              </div>
            </div>
          </section>

          {/* results table */}
          <section className="card overflow-hidden">
            <div className="border-b border-line px-8 py-6">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                <Gauge className="h-5 w-5 text-violet-600" /> Results — QAOA vs classical baselines
              </h2>
              <p className="prose-ts mt-1.5 text-sm">
                Small documented test instances, fixed seeds. Objective = total review priority within budget (higher is better).
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-surface text-xs uppercase tracking-wider text-ink-600">
                    <th className="px-6 py-3.5">Instance</th>
                    <th className="px-4 py-3.5">Items</th>
                    <th className="px-4 py-3.5">Budget</th>
                    <th className="px-4 py-3.5">Exact (DP)</th>
                    <th className="px-4 py-3.5">Greedy</th>
                    <th className="px-4 py-3.5">QAOA (sim)</th>
                    <th className="px-4 py-3.5">QAOA gap</th>
                    <th className="px-4 py-3.5">Qubits</th>
                    <th className="px-4 py-3.5">Depth</th>
                    <th className="px-4 py-3.5">Shots</th>
                    <th className="px-4 py-3.5">Runtime</th>
                  </tr>
                </thead>
                <tbody>
                  {results.results.map((r, i) => (
                    <tr key={r.instance} className={i % 2 ? 'bg-surface/50' : ''}>
                      <td className="px-6 py-3.5 font-semibold">{r.instance}</td>
                      <td className="px-4 py-3.5">{r.n_items}</td>
                      <td className="px-4 py-3.5">{r.budget}</td>
                      <td className="px-4 py-3.5 font-bold text-verify-700">{r.exact_objective}</td>
                      <td className="px-4 py-3.5">{r.greedy_objective} <span className="text-xs text-ink-600">({r.greedy_gap_to_exact_pct}% gap)</span></td>
                      <td className="px-4 py-3.5">{r.qaoa_objective ?? '—'}</td>
                      <td className="px-4 py-3.5">
                        {r.qaoa_gap_to_exact_pct !== null ? `${r.qaoa_gap_to_exact_pct}%` : '—'}
                      </td>
                      <td className="px-4 py-3.5">{r.qubits}</td>
                      <td className="px-4 py-3.5">{r.circuit_depth ?? '—'}</td>
                      <td className="px-4 py-3.5">{r.shots}</td>
                      <td className="px-4 py-3.5">{r.qaoa_runtime_s}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-line bg-surface px-8 py-4 text-xs text-ink-600">
              Seed: fixed per instance · executed {results.executed_at} · simulator: {String(results.reproducibility.simulator ?? 'PennyLane default.qubit')} (state-vector, classical CPU)
            </div>
          </section>

          {/* honest conclusion */}
          <section className="card border-violet-200 px-8 py-8">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-violet-800">
              <CheckCircle2 className="h-5 w-5" /> Honest conclusion
            </h2>
            <p className="prose-ts mt-3">{results.honest_conclusion}</p>
            <ul className="mt-5 space-y-2.5">
              {results.limitations.map((l, i) => (
                <li key={i} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-ink-800">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-status-quality" /> {l}
                </li>
              ))}
            </ul>
          </section>

          {/* reproducibility */}
          <section className="card px-8 py-8">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <Timer className="h-5 w-5 text-violet-600" /> Reproducibility &amp; resources
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {Object.entries(results.reproducibility).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between rounded-2xl bg-surface px-5 py-3">
                  <span className="text-xs font-semibold capitalize text-ink-700">{k.replace(/_/g, ' ')}</span>
                  <span className="text-sm font-bold text-ink-900">{String(v)}</span>
                </div>
              ))}
            </div>
            <p className="prose-ts mt-4 text-xs">
              Full experiment note (problem formulation, Hamiltonian derivation, evaluation protocol) lives in{' '}
              <code>docs/05-quantum-lab-experiment.md</code> in the repository.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
