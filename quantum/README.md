# TruthScan Quantum Lab

Experimental hybrid classical-quantum research module. **Never used in product-safety decisions.**

## What it does
Solves a small evidence-review prioritisation problem (0-1 knapsack over approved *operational* workload criteria) three ways — greedy baseline, exact DP baseline, and QAOA on a PennyLane state-vector **simulator** — then reports the comparison honestly.

## Run

```bash
python3 -m venv .venv-quantum
.venv-quantum/bin/pip install -r requirements.txt
.venv-quantum/bin/python experiment.py
# → results/quantum_results.json (served at GET /api/quantum/results)
```

## Files
- `problem.py` — problem formulation, test instances, classical baselines, QUBO→Ising encoding
- `experiment.py` — QAOA runner, metrics, honest conclusion, reproducibility metadata
- `results/quantum_results.json` — committed run output (2026-11-27)

## Guardrails
- Simulator results are labelled simulated everywhere in the UI.
- Outputs cannot create/confirm/downgrade/remove any regulatory finding (read-only API; feature flag `TRUTHSCAN_QUANTUM_ENABLED`).
- No personal or confidential data enters the module; all inputs are synthetic, documented test instances.
- Full experiment note: `../docs/05-quantum-lab-experiment.md`.
