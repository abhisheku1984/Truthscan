"""
TruthScan Quantum Lab — problem formulation (documented, reproducible).

PROBLEM (operational, NOT a safety score)
-----------------------------------------
Evidence-review prioritisation under a fixed reviewer-hour budget.

Given N review-candidate records (evidence items awaiting verification), each with
four ORATIONAL priority features (defined, sourced and approved as workflow
criteria — they measure review workload, never product safety):

    x1 incompleteness   : fraction of required fields missing            (0..1)
    x2 alert_relevance  : proximity to a pending regulatory alert        (0..1)
    x3 user_demand      : normalised user submissions referencing it     (0..1)
    x4 staleness        : age of last verification, normalised           (0..1)

priority value v_i = w . x_i, with approved weights w = [0.35, 0.30, 0.20, 0.15]
(sums to 1.0; values scaled to 0..10). Review cost c_i is estimated reviewer
hours. With a fixed budget B (hours), select a subset S maximising

    sum_{i in S} v_i   subject to   sum_{i in S} c_i <= B,   x_i in {0,1}

This is a 0-1 knapsack instance. The SAME integer model is given to:
  (a) greedy value/weight baseline,
  (b) exact dynamic-programming optimum,
  (c) QAOA on a state-vector simulator (minimising a penalised QUBO).

Instances are synthetic but deterministic (fixed seed), labelled as test data.
"""

from __future__ import annotations
import numpy as np

# Approved operational criteria weights (documented; sum = 1.0)
FEATURE_WEIGHTS = np.array([0.35, 0.30, 0.20, 0.15])

# Costs are expressed in TENTHS of reviewer-hours so the DP is exact on integers.
COST_SCALE = 10


def make_instances() -> list[dict]:
    """Three deterministic, hand-checkable test instances (fixed seeds)."""
    instances = []

    # ── Instance A: toy, n=4 — fully checkable by hand ──────────────────
    features_a = np.array([
        [0.9, 0.8, 0.5, 0.7],   # high-priority stale record
        [0.2, 0.1, 0.1, 0.3],   # low priority
        [0.6, 0.7, 0.6, 0.4],   # medium-high
        [0.4, 0.3, 0.2, 0.8],   # stale but calm
    ])
    costs_a = np.array([2.0, 1.0, 1.5, 1.0])  # hours
    budget_a = 3.0
    instances.append({"name": "A_toy_n4", "features": features_a, "costs": costs_a, "budget": budget_a,
                      "note": "Toy instance, hand-checkable optimum."})

    # ── Instance B: small, n=8 ──────────────────────────────────────────
    rng_b = np.random.default_rng(42)
    features_b = np.round(rng_b.uniform(0, 1, size=(8, 4)), 3)
    costs_b = np.round(rng_b.uniform(0.5, 2.5, size=8) * 2) / 2  # 0.5h granularity
    budget_b = 6.0
    instances.append({"name": "B_small_n8", "features": features_b, "costs": costs_b, "budget": budget_b,
                      "note": "Small instance (seed 42). QAOA p=2."})

    # ── Instance C: medium, n=12 (simulator-comfortable upper end) ──────
    rng_c = np.random.default_rng(7)
    features_c = np.round(rng_c.uniform(0, 1, size=(12, 4)), 3)
    costs_c = np.round(rng_c.uniform(0.5, 3.0, size=12) * 2) / 2
    budget_c = 9.0
    instances.append({"name": "C_medium_n12", "features": features_c, "costs": costs_c, "budget": budget_c,
                      "note": "Medium instance (seed 7). QAOA p=1 to bound runtime."})

    out = []
    for inst in instances:
        values = np.round(inst["features"] @ FEATURE_WEIGHTS * 10, 3)  # 0..10
        out.append({
            **inst,
            "values": values,
            "costs_int": (inst["costs"] * COST_SCALE).astype(int),
            "budget_int": int(inst["budget"] * COST_SCALE),
        })
    return out


# ── classical baselines ─────────────────────────────────────────────────

def exact_knapsack(values: np.ndarray, costs_int: np.ndarray, budget_int: int) -> tuple[float, list[int]]:
    """Exact 0-1 knapsack via dynamic programming (integer costs)."""
    n = len(values)
    scale = 1000  # values scaled to ints for DP
    v_int = np.round(values * scale).astype(int)
    dp = np.zeros(budget_int + 1, dtype=int)
    keep = np.zeros((n, budget_int + 1), dtype=bool)
    for i in range(n):
        c = int(costs_int[i])
        for b in range(budget_int, c - 1, -1):
            cand = dp[b - c] + v_int[i]
            if cand > dp[b]:
                dp[b] = cand
                keep[i, b] = True
    # reconstruct
    chosen: list[int] = []
    b = budget_int
    for i in range(n - 1, -1, -1):
        if keep[i, b]:
            chosen.append(i)
            b -= int(costs_int[i])
    chosen.reverse()
    return float(dp[budget_int]) / scale, chosen


def greedy_knapsack(values: np.ndarray, costs_int: np.ndarray, budget_int: int) -> tuple[float, list[int]]:
    """Greedy by value/weight ratio (documented baseline; no backfilling)."""
    ratio_order = sorted(range(len(values)), key=lambda i: -(values[i] / costs_int[i] if costs_int[i] else 1e9))
    chosen: list[int] = []
    used = 0
    for i in ratio_order:
        if used + int(costs_int[i]) <= budget_int:
            chosen.append(i)
            used += int(costs_int[i])
    chosen.sort()
    return float(sum(values[i] for i in chosen)), chosen


# ── QUBO / Ising encoding for QAOA ──────────────────────────────────────

def build_ising(values: np.ndarray, costs_int: np.ndarray, budget_int: int):
    """
    Penalised QUBO -> Ising (z_i = ±1, x_i = (1 - z_i)/2).

    minimise  -sum v_i x_i + P * (sum c_i x_i - B)^2   (penalty active on violation)
    with integer costs and P = sum(v) + 1 > total possible value, any infeasible
    solution is strictly worse than the feasible optimum.

    Returns (h, J, const) with E(z) = const + sum h_i z_i + sum_{i<j} J_ij z_i z_j.
    """
    n = len(values)
    P = float(values.sum()) + 1.0
    costs = costs_int.astype(float)

    # QUBO coefficients (x_i linear q_i, quadratic q_ij), dropping constants for now
    q_lin = np.zeros(n)
    q_quad = np.zeros((n, n))
    const = 0.0

    q_lin += -values                       # -sum v_i x_i

    # penalty P * (c.x - B)^2 = P * [ sum c_i^2 x_i + 2 sum_{i<j} c_i c_j x_i x_j - 2B sum c_i x_i + B^2 ]
    q_lin += P * (costs ** 2 - 2 * budget_int * costs)
    for i in range(n):
        for j in range(i + 1, n):
            q_quad[i, j] += P * 2 * costs[i] * costs[j]
    const += P * budget_int ** 2

    # substitute x = (1 - z)/2
    h = np.zeros(n)
    J = np.zeros((n, n))
    const2 = 0.0

    for i in range(n):
        # q_i x_i = q_i/2 - q_i/2 z_i
        h[i] += -q_lin[i] / 2
        const2 += q_lin[i] / 2
    for i in range(n):
        for j in range(i + 1, n):
            q = q_quad[i, j]
            if q == 0:
                continue
            # q x_i x_j = q/4 (1 - z_i - z_j + z_i z_j)
            J[i, j] += q / 4
            h[i] += -q / 4
            h[j] += -q / 4
            const2 += q / 4

    return h, J, const + const2


def energy(z: np.ndarray, h: np.ndarray, J: np.ndarray, const: float) -> float:
    e = const + float(h @ z)
    for i in range(len(z)):
        for j in range(i + 1, len(z)):
            e += J[i, j] * z[i] * z[j]
    return e


def bitstring_from_z(z: np.ndarray) -> list[int]:
    return [int((1 - zi) / 2) for zi in z]


def evaluate_solution(bits: list[int], values: np.ndarray, costs_int: np.ndarray, budget_int: int) -> tuple[float, float, bool]:
    v = float(sum(values[i] for i, b in enumerate(bits) if b))
    c = float(sum(costs_int[i] for i, b in enumerate(bits) if b))
    return v, c, c <= budget_int
