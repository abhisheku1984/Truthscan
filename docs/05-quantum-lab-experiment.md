# TruthScan Quantum Lab — Experiment Note

**Experiment:** `truthscan-quantum-lab-qaoa-knapsack-v1`
**Status:** experimental, simulated, isolated from all product-safety decisions
**Executed:** 2026-11-27 (results committed at `quantum/results/quantum_results.json`)

## 1. Problem formulation

**Operational problem — evidence-review prioritisation under a fixed reviewer-hour budget.**
Given N review-candidate records and a reviewer-hour budget B, select the subset S that maximises total **review priority** subject to total review cost ≤ B.

This is a 0-1 knapsack: maximise Σᵢ vᵢxᵢ s.t. Σᵢ cᵢxᵢ ≤ B, xᵢ ∈ {0,1}.

Priority value vᵢ = w · xᵢ over four *operational* features (approved workflow criteria — they measure review workload, **never product safety**):

| Feature | Meaning | Weight |
|---|---|---|
| incompleteness | fraction of required record fields missing | 0.35 |
| alert_relevance | proximity to a pending regulatory alert | 0.30 |
| user_demand | normalised user submissions referencing the record | 0.20 |
| staleness | age of last verification | 0.15 |

Values scaled 0–10; costs are reviewer hours (integerised to 0.1h units for the exact solver).

**Encoding for QAOA:** penalised QUBO, minimise −Σ vᵢxᵢ + P·(Σ cᵢxᵢ − B)², with P = Σv + 1 so any infeasible solution is strictly worse than the feasible optimum (integer costs ⇒ minimum violation ≥ 1 unit). Substituting xᵢ=(1−zᵢ)/2 gives an Ising Hamiltonian H = const + Σ hᵢZᵢ + Σ Jᵢⱼ ZᵢZⱼ used as the QAOA cost Hamiltonian.

## 2. Methods

**Classical baselines (built and tested first):**
1. Greedy by value/weight ratio (documented, no backfilling).
2. Exact dynamic-programming optimum on integer costs.

**Quantum method:** QAOA (p layers of cost + mixer unitaries; cost unitary compiled to RZ/CNOT pairs, mixer to RX), expectation ⟨H⟩ evaluated on PennyLane `default.qubit` (state-vector **simulator**), parameters optimised with scipy COBYLA from a fixed-seed random init. Final readout: 1024-shot sampling of the optimised circuit; the best feasible sampled bitstring is the QAOA solution. Circuit depth and gate counts reported from PennyLane's resource tracker.

**Instances (synthetic, deterministic, labelled test data):**

| Instance | n | Budget | p layers | Seed | Notes |
|---|---|---|---|---|---|
| A_toy_n4 | 4 | 3.0 h | 2 | 11 | hand-checkable |
| B_small_n8 | 8 | 6.0 h | 2 | 42 | rng seed 42 |
| C_medium_n12 | 12 | 9.0 h | 1 | 7 | rng seed 7; p=1 bounds runtime |

## 3. Results (run of 2026-11-27)

| Instance | Exact (DP) | Greedy (gap) | QAOA-sim (gap) | Qubits | Depth | Gates | Shots | QAOA runtime | Feasible samples |
|---|---|---|---|---|---|---|---|---|---|
| A_toy_n4 | **11.50** | 9.90 (13.91%) | **11.50 (0.0%)** | 4 | 32 | 56 | 1024 | 0.45 s | 57% |
| B_small_n8 | **30.44** | 30.44 (0.0%) | 30.01 (1.4%) | 8 | 68 | 208 | 1024 | 1.57 s | 81% |
| C_medium_n12 | **35.21** | 35.12 (0.25%) | 33.73 (4.2%) | 12 | 66 | 234 | 1024 | 1.36 s | 23% |

Hand-check (Instance A): values = [7.60, 1.65, 6.00, 3.90] (computed as w·features×10), costs = [2.0, 1.0, 1.5, 1.0], budget 3.0 h. Enumerating feasible subsets by hand: {0,3} = 11.50 (cost 3.0) is optimal; {2,3} = 9.90 (cost 2.5) is what greedy picks (value/weight order 2→3→0→1, item 0 does not fit). Both match the committed `exact_selection`/`greedy_selection` in the results JSON, and QAOA's sampled solution also attains 11.50 — independently re-checkable from `qaoa_bits`.

## 4. Metrics & resource usage

- Solution quality: objective value and optimality gap vs exact (table above).
- Runtime: QAOA 0.45–1.6 s per instance on 2 CPU / 4 GB sandbox (total 3.5 s); exact DP solves each instance in < 1 ms.
- Circuit resources: 4–12 qubits; depth 32–68; 56–234 gates (1- and 2-qubit).
- Shots: 1024 per final readout (simulator shots, **not** hardware shots).
- Variability: initial parameters fixed by seed; shot noise in the final readout can shift the selected bitstring between runs (observed ±1.4% on instance B).

## 5. Honest conclusion

**No quantum advantage is demonstrated or claimed.** At these sizes the exact classical solver is optimal in under a millisecond, greedy is a cheap near-optimal heuristic, and QAOA on a simulator is orders of magnitude slower with equal or worse solution quality (it matched the optimum on the toy instance and trailed greedy at n=12 with p=1). The experiment validates the hybrid pipeline, the problem encoding and the reproducibility discipline. **The production review-prioritisation workflow remains classical** (exact DP / greedy), and Quantum Lab output can never create, confirm, downgrade or remove any regulatory finding.

## 6. Limitations

1. Simulator execution only — `default.qubit` is classical state-vector simulation; **not quantum hardware**.
2. Instance sizes small (n ≤ 12): state-vector memory grows 2ⁿ; practical local limit ≈ 20 qubits.
3. QAOA is heuristic and shot-noise sensitive; results vary with init parameters and p.
4. Priority features/weights are approved operational workload criteria — **not safety scores**; never interpret them as product safety.
5. The exact solver already gives the optimum; QAOA is retained purely as a research comparison.
6. Real quantum hardware was not used: access, limits, privacy terms and costs would need explicit verification and user approval first (none taken).

## 7. Reproducibility

```
python3 -m venv .venv-quantum
.venv-quantum/bin/pip install -r quantum/requirements.txt
.venv-quantum/bin/python quantum/experiment.py
# → quantum/results/quantum_results.json
```

Fixed seeds per instance (11 / 42 / 7), PennyLane 0.45.1 (`default.qubit`), scipy COBYLA, 1024 shots. The API serves the committed JSON at `GET /api/quantum/results`; the feature flag `TRUTHSCAN_QUANTUM_ENABLED=0` disables the entire module without affecting any core workflow.

## 8. Future work (documented, not claimed)

- Quantum-kernel product-record matching as a *research comparison* only (state-preparation cost dominates at realistic sizes).
- Larger QUBO instances on state-vector/simulator backends up to n ≈ 20, with classical MIP baselines (e.g., OR-Tools) for fairness.
- Any hardware run requires: verified account terms, data-privacy review (no personal data ever leaves the classical boundary), cost approval from the product owner.
