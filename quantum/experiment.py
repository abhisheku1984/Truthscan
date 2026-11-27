"""
TruthScan Quantum Lab — QAOA experiment runner (hybrid classical-quantum).

Pipeline per instance:
  1. classical baselines (greedy, exact DP) on the integer knapsack model;
  2. QAOA (p layers) on PennyLane's `default.qubit` state-vector SIMULATOR,
     optimising <H> with COBYLA (fixed RNG seed for parameter init);
  3. final readout: 1024-shot sampling of the optimised circuit; best feasible
     sampled bitstring is the QAOA solution (simulator shots — not hardware);
  4. metrics: objective values, optimality gaps, qubits, gate counts (depth),
     shots, runtimes.

Run:  python quantum/experiment.py
Out:  quantum/results/quantum_results.json  (served by /api/quantum/results)

This module is research-only. Its output is never used in any product-safety
finding (enforced by API design and by the application feature flag).
"""

from __future__ import annotations
import json
import time
from pathlib import Path

import numpy as np
import pennylane as qml

from problem import (
    make_instances, exact_knapsack, greedy_knapsack,
    build_ising, energy, bitstring_from_z, evaluate_solution, COST_SCALE,
)

SHOTS = 1024
SEEDS = {"A_toy_n4": 11, "B_small_n8": 42, "C_medium_n12": 7}
P_LAYERS = {"A_toy_n4": 2, "B_small_n8": 2, "C_medium_n12": 1}
MAXITER = {"A_toy_n4": 120, "B_small_n8": 120, "C_medium_n12": 90}


def run_qaoa(values, costs_int, budget_int, p: int, seed: int, maxiter: int):
    n = len(values)
    h, J, const = build_ising(values, costs_int, budget_int)

    # Pauli terms for the cost Hamiltonian
    coeffs, obs = [], []
    for i in range(n):
        if abs(h[i]) > 1e-12:
            coeffs.append(float(h[i]))
            obs.append(qml.PauliZ(i))
    for i in range(n):
        for j in range(i + 1, n):
            if abs(J[i, j]) > 1e-12:
                coeffs.append(float(J[i, j]))
                obs.append(qml.PauliZ(i) @ qml.PauliZ(j))
    H = qml.Hamiltonian(coeffs, obs)

    dev = qml.device("default.qubit", wires=n)

    def circuit(params):
        gammas, betas = params[:p], params[p:]
        for w in range(n):
            qml.Hadamard(wires=w)
        for layer in range(p):
            # cost unitary exp(-i gamma H): RZ for 1-local, CNOT-RZ-CNOT for 2-local
            for coef, term in zip(coeffs, obs):
                wires = term.wires
                if len(wires) == 1:
                    qml.RZ(2 * gammas[layer] * coef, wires=wires[0])
                else:
                    qml.CNOT(wires=[wires[0], wires[1]])
                    qml.RZ(2 * gammas[layer] * coef, wires=wires[1])
                    qml.CNOT(wires=[wires[0], wires[1]])
            # mixer exp(-i beta sum X)
            for w in range(n):
                qml.RX(2 * betas[layer], wires=w)

    @qml.qnode(dev, interface="numpy")
    def cost_node(params):
        circuit(params)
        return qml.expval(H)

    @qml.qnode(dev, interface="numpy")
    def sample_node(params):
        circuit(params)
        return qml.sample()

    rng = np.random.default_rng(seed)
    params = rng.uniform(0, np.pi, size=2 * p)

    t0 = time.time()
    best_params, best_energy = params.copy(), float("inf")

    def objective(x):
        e = float(cost_node(x))
        return e

    # simple COBYLA via scipy (bundled with pennylane)
    from scipy.optimize import minimize
    res = minimize(objective, params, method="COBYLA",
                   options={"maxiter": maxiter, "rhobeg": 0.6, "tol": 1e-6})
    params = res.x
    runtime = time.time() - t0

    # gate counts / depth from the expanded tape
    try:
        specs = qml.specs(cost_node)(params)
        resources = getattr(specs, "resources", None)
        if resources is None and isinstance(specs, dict):
            resources = specs.get("resources")
        depth = int(getattr(resources, "depth", 0)) or None
        num_gates = int(getattr(resources, "num_gates", 0)) or None
        gate_sizes = {str(k): int(v) for k, v in (getattr(resources, "gate_sizes", {}) or {}).items()}
    except Exception:
        depth, num_gates, gate_sizes = None, None, {}

    # shots-based final readout on the simulator
    samples = sample_node(params, shots=SHOTS)  # shape (shots, n) of 0/1? default.qubit returns basis samples as ints
    samples = np.array(samples)
    if samples.ndim == 1:  # n == 1 safety
        samples = samples.reshape(-1, 1)
    # PennyLane samples computational basis as 0/1 ints for qml.sample() without observable
    best_bits, best_val, best_feas = None, -1.0, False
    feasible_seen = 0
    for s in samples:
        bits = [int(b) for b in s]
        v, c, feas = evaluate_solution(bits, values, costs_int, budget_int)
        if feas:
            feasible_seen += 1
            if v > best_val:
                best_bits, best_val, best_feas = bits, v, True

    if best_bits is None:
        # no feasible sample found (possible but unlikely with 1024 shots) —
        # fall back to the raw first sample and mark infeasible explicitly.
        best_bits = [int(b) for b in samples[0]]
        best_val, _, best_feas = evaluate_solution(best_bits, values, costs_int, budget_int)

    final_energy = energy(np.array([1 - 2 * b for b in best_bits]), h, J, const)

    return {
        "qaoa_objective": round(best_val, 3),
        "qaoa_bits": best_bits,
        "qaoa_feasible": bool(best_feas),
        "qaoa_runtime_s": round(runtime, 2),
        "qubits": n,
        "circuit_depth": depth,
        "num_gates": num_gates,
        "gate_sizes": gate_sizes,
        "shots": SHOTS,
        "p_layers": p,
        "final_energy": round(float(final_energy), 4),
        "scipy_message": str(res.message),
        "feasible_sample_fraction": round(feasible_seen / SHOTS, 3),
    }


def main():
    results = []
    t_all = time.time()

    for inst in make_instances():
        values, costs_int, budget_int = inst["values"], inst["costs_int"], inst["budget_int"]
        n = len(values)

        exact_obj, exact_sel = exact_knapsack(values, costs_int, budget_int)
        greedy_obj, greedy_sel = greedy_knapsack(values, costs_int, budget_int)

        p = P_LAYERS[inst["name"]]
        seed = SEEDS[inst["name"]]
        q = run_qaoa(values, costs_int, budget_int, p, seed, MAXITER[inst["name"]])

        def gap(o):
            return round(100 * (exact_obj - o) / exact_obj, 2) if exact_obj > 0 else None

        results.append({
            "instance": inst["name"],
            "note": inst["note"],
            "n_items": n,
            "budget_hours": inst["budget"],
            "budget": inst["budget"],
            "values": [round(float(v), 3) for v in values],
            "costs_hours": [float(c) for c in inst["costs"]],
            "exact_objective": round(exact_obj, 3),
            "exact_selection": exact_sel,
            "greedy_objective": round(greedy_obj, 3),
            "greedy_selection": greedy_sel,
            "greedy_gap_to_exact_pct": gap(greedy_obj),
            "qaoa_objective": q["qaoa_objective"],
            "qaoa_gap_to_exact_pct": gap(q["qaoa_objective"]),
            "qaoa_feasible": q["qaoa_feasible"],
            "qubits": q["qubits"],
            "circuit_depth": q["circuit_depth"],
            "num_gates": q["num_gates"],
            "gate_sizes": q["gate_sizes"],
            "shots": q["shots"],
            "p_layers": q["p_layers"],
            "qaoa_runtime_s": q["qaoa_runtime_s"],
            "feasible_sample_fraction": q["feasible_sample_fraction"],
            "seed": seed,
        })
        print(f"[quantum-lab] {inst['name']}: exact={exact_obj:.2f} greedy={greedy_obj:.2f} "
              f"qaoa={q['qaoa_objective']:.2f} (p={p}, {q['qubits']} qubits, {q['qaoa_runtime_s']}s)")

    total_s = round(time.time() - t_all, 2)

    out = {
        "experiment": "truthscan-quantum-lab-qaoa-knapsack-v1",
        "executed_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "problem": {
            "name": "Evidence-review prioritisation under a fixed reviewer-hour budget",
            "type": "0-1 knapsack (constrained selection)",
            "objective": "maximise total review priority within budget B (operational workload criteria, NOT a safety score)",
            "features": ["incompleteness (w=0.35)", "alert_relevance (w=0.30)", "user_demand (w=0.20)", "staleness (w=0.15)"],
            "encoding": "penalised QUBO -> Ising via x_i=(1-z_i)/2; penalty P = sum(v)+1 enforces budget feasibility in the ground state",
        },
        "algorithm": {
            "name": "QAOA",
            "description": f"QAOA (alternating cost/mixer layers) optimised with COBYLA on the PennyLane default.qubit state-vector simulator; final readout via {SHOTS}-shot sampling",
            "layers_p": P_LAYERS,
        },
        "baseline": {
            "description": "Greedy by value/weight ratio (no backfilling) and exact dynamic-programming optimum on integer costs",
        },
        "results": results,
        "metrics_summary": {
            "total_runtime_s": total_s,
            "max_qubits": max(r["qubits"] for r in results),
            "shots_per_instance": SHOTS,
        },
        "honest_conclusion": (
            "At these instance sizes (n <= 12) the exact classical solver is optimal in milliseconds, greedy is a "
            "cheap near-optimal heuristic, and QAOA on a simulator is orders of magnitude slower with no accuracy "
            "advantage — a p=1/2 QAOA typically matches or trails greedy. No quantum advantage is demonstrated or "
            "claimed. The experiment validates the hybrid pipeline, the encoding and the reproducibility discipline; "
            "the production review-prioritisation workflow remains classical."
        ),
        "limitations": [
            "Simulator execution only — default.qubit is a classical state-vector simulation, NOT quantum hardware.",
            "Instance sizes are small (n <= 12): state-vector memory grows as 2^n; practical local limit ~20 qubits.",
            "QAOA is heuristic and shot-noise sensitive; results vary with initial parameters and layer count p.",
            "Priority features and weights are approved operational workload criteria — they are not product safety scores and must never be interpreted as such.",
            "The exact solver already gives the optimum; QAOA is retained purely as a research comparison.",
            "Quantum Lab output cannot create, confirm, downgrade or remove any regulatory finding (enforced by API design).",
        ],
        "reproducibility": {
            "simulator": "PennyLane default.qubit (state-vector)",
            "pennylane_version": qml.version(),
            "seeds": SEEDS,
            "optimizer": "scipy COBYLA",
            "shots": SHOTS,
            "command": "python quantum/experiment.py",
        },
    }

    outdir = Path(__file__).parent / "results"
    outdir.mkdir(exist_ok=True)
    (outdir / "quantum_results.json").write_text(json.dumps(out, indent=2))
    print(f"[quantum-lab] wrote {outdir / 'quantum_results.json'} (total {total_s}s)")


if __name__ == "__main__":
    main()
