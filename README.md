# nonogram-solver-01-run-20261202

Nonogram solver for the make.fun bounty "Build the best nonogram solver,
2 December 2026".

## How it works

`main.ts` answers every instance of a set in one run:

1. Line solving to a fixed point (every row and column solved exactly,
   again and again until nothing moves).
2. Full probing: every unknown cell tried both ways; a value that
   contradicts is ruled out.
3. Depth-first search over the remaining cells, with line solving (and
   probing) at every node.

Work is budgeted deterministically in line solves, never by the wall
clock, so two executions write identical bytes. Small (up to 30 a side)
and medium (40–50) puzzles solve well inside their budgets; the big
(60–70) ones get one probe pass plus a bounded plain search, in case a
drawn big puzzle happens to be easy. An unsolved instance is still
answered in the stated format with the best partial grid found, so every
instance is answered.

## Files

- `main.ts` — the entry's own orchestration and budget allocation.
- `nonogram.mjs`, `puzzle.mjs` — make.fun's reference solver from the
  competition kit (MIT; see `LICENSE` and `NOTICE`).

## Local check

```
node <kit>/cli/makefun.mjs grade-local --kit <kit> --bot . --driver process
```

Practice set: 600,000 (solves i001–i006; the 60–70 puzzles are random
dense grids where single-cell probing settles almost nothing).
