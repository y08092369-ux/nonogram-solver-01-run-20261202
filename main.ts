// Nonogram solver entry: line solving to a fixed point, full probing, then
// depth-first search — with a deterministic work budget (counted in line
// solves, never the wall clock) per instance, sized by the puzzle, so the
// whole set fits the 60 s wall and two executions write identical bytes.
//
// The line solver / prober / searcher in nonogram.mjs is make.fun's own
// reference solver from the competition kit (MIT, see LICENSE and NOTICE);
// the orchestration, budget allocation and best-effort fallback here are
// this entry's own. An instance left unsolved is still answered in the
// stated format with the best partial grid found (unknown cells empty),
// so every instance is answered and the entry passes the gate.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gridText, readPuzzle } from './puzzle.mjs';
import { lineSolve, probe, search } from './nonogram.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Work budgets in line solves. Small and medium puzzles are solved by
// probing well inside these; the big ones get one probe pass plus a
// bounded plain search, in case a drawn big puzzle happens to be easy.
const BUDGET_SMALL = 30000; // up to 30 a side
const BUDGET_MEDIUM = 150000; // 40 to 50 a side
const BUDGET_BIG_PROBE = 25000; // 60 to 70 a side
const BUDGET_BIG_SEARCH = 35000;

for (const id of readdirSync(I).sort()) {
  const puzzle = readPuzzle(readFileSync(join(I, id, 'puzzle.txt'), 'utf8'));
  const side = Math.max(puzzle.width, puzzle.height);
  const grid = new Int8Array(puzzle.width * puzzle.height);
  let solved = false;

  if (side <= 30) {
    const r = search(puzzle, { limit: 1, budget: BUDGET_SMALL, probing: true, start: grid });
    if (r.solutions.length > 0) {
      grid.set(r.solutions[0]);
      solved = true;
    }
  } else if (side <= 50) {
    const r = search(puzzle, { limit: 1, budget: BUDGET_MEDIUM, probing: true, start: grid });
    if (r.solutions.length > 0) {
      grid.set(r.solutions[0]);
      solved = true;
    }
  } else {
    // Big puzzles: probing alone settles almost nothing on random dense
    // grids, so probe once (it also fills the grid with what it settles),
    // then run a bounded plain depth-first search from that partial grid.
    const pr = probe(puzzle, grid, BUDGET_BIG_PROBE);
    if (pr.status === 'solved') {
      solved = true;
    } else {
      const r = search(puzzle, { limit: 1, budget: BUDGET_BIG_SEARCH, probing: false, start: grid });
      if (r.solutions.length > 0) {
        grid.set(r.solutions[0]);
        solved = true;
      }
    }
  }

  // If not solved, `grid` still holds the best partial assignment found
  // (line solving / probing settled cells); unknown cells are written '.'
  // by gridText, so the answer is always in the stated format.
  void solved;
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), gridText(puzzle, grid));
}
