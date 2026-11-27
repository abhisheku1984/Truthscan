import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { all, get, run } from '../db/index.js';
import { asyncRoute, HttpError } from '../middleware/errors.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const QUANTUM_DIR = path.join(__dirname, '..', '..', '..', 'quantum');
const RESULTS_FILE = path.join(QUANTUM_DIR, 'results', 'quantum_results.json');

const ENABLED = (process.env.TRUTHSCAN_QUANTUM_ENABLED ?? '1') === '1';

export const quantumRouter = Router();

quantumRouter.get('/status', (_req, res) => {
  res.json({
    enabled: ENABLED,
    mode: ENABLED ? 'experimental' : 'disabled',
    disclaimer: [
      'TruthScan Quantum Lab is an experimental research module executed on a classical simulator.',
      'Simulator execution is NOT execution on quantum hardware.',
      'Quantum Lab outputs never create, confirm, change or remove any regulatory finding or safety statement.',
      'The core application is fully functional with Quantum Lab disabled.',
    ],
  });
});

quantumRouter.get('/runs', (_req, res) => {
  const rows = all('SELECT run_key, algorithm, simulator, qubits, p_layers, shots, seed, metrics_json, executed_at, notes FROM quantum_runs ORDER BY id DESC LIMIT 20');
  res.json({
    runs: rows.map(r => ({ ...r, metrics: r.metrics_json ? JSON.parse(r.metrics_json as string) : null })),
    saved_results_exist: fs.existsSync(RESULTS_FILE),
  });
});

quantumRouter.get('/results', asyncRoute(async (_req, res) => {
  if (!fs.existsSync(RESULTS_FILE)) throw new HttpError(404, 'no_results_yet');
  const data = JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf8'));
  res.json(data);
}));

quantumRouter.post('/run', asyncRoute(async (_req, res) => {
  if (!ENABLED) throw new HttpError(503, 'quantum_lab_disabled');
  if (fs.existsSync(RESULTS_FILE)) {
    // Serve the verified saved run; live re-execution is an admin/CLI operation
    // (documented in docs/05-quantum-lab-experiment.md) to keep API latency bounded.
    const data = JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf8'));
    return res.json({ source: 'saved_results', ...data });
  }
  throw new HttpError(503, 'run_the_experiment_cli_first');
}));

// record a completed run (used by the CLI runner)
export function recordQuantumRun(metrics: Record<string, unknown>, result: Record<string, unknown>) {
  run(`INSERT OR REPLACE INTO quantum_runs (run_key, algorithm, simulator, qubits, p_layers, shots, seed, metrics_json, result_json, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    String(metrics.run_key ?? 'qaoa-knapsack-v1'),
    String(metrics.algorithm ?? 'QAOA'),
    String(metrics.simulator ?? 'PennyLane default.qubit'),
    Number(metrics.qubits ?? 0),
    Number(metrics.p_layers ?? 0),
    Number(metrics.shots ?? 0),
    Number(metrics.seed ?? 0),
    JSON.stringify(metrics),
    JSON.stringify(result),
    'Recorded by quantum runner');
}
