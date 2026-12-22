import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLevelShape } from '../src/core/rules';
import { countSolutions } from '../src/core/solver';
import * as game from '../src/state/game';
import { emptyProgress, recordWin } from '../src/state/progress';
import { stepAllows, stepDone, tutorials } from '../src/tutorial';

for (const t of tutorials) {
  test(`tutorial ${t.number}: the puzzle is valid and has exactly one solution`, () => {
    assert.deepEqual(checkLevelShape(t.level), []);
    assert.equal(countSolutions(t.level.regions, 2), 1);
  });

  test(`tutorial ${t.number}: following the script step by step solves the board`, () => {
    let s = game.newGame(t.level, 'tutorial', t.number, 0);
    for (const [k, step] of t.steps.entries()) {
      if (step.kind === 'info') {
        assert.equal(stepDone(step, s), false);
        assert.equal(stepAllows(step, 0), false, 'board is locked during info steps');
        continue;
      }
      if (step.kind === 'free') {
        // The player finishes alone: tap the remaining solution cells.
        t.level.solution.forEach((c, r) => {
          const i = r * t.level.size + c;
          while (s.board[i] !== 2) s = game.tap(s, i, 0);
        });
        assert.ok(stepDone(step, s), `step ${k} (free) should end with a win`);
        continue;
      }
      // Every target cell must be touchable, and nothing else.
      for (let i = 0; i < t.level.size ** 2; i++) assert.equal(stepAllows(step, i), step.cells.includes(i));
      let guard = 0;
      while (!stepDone(step, s)) {
        const target = step.cells.find((i) => (step.kind === 'cross' ? s.board[i] !== 1 : true))!;
        s = game.tap(s, target, 0);
        assert.ok(++guard < 6, `step ${k} (${step.kind}) never finished`);
      }
      // Glowing "place" targets must be dark (legal) when the step starts the lantern.
      if (step.kind === 'place') assert.equal(s.event.type === 'placed' || s.event.type === 'won', true, `step ${k} should place a lantern, got ${s.event.type}`);
    }
    assert.equal(s.status, 'won');
    assert.equal(s.hearts, game.MAX_HEARTS, 'tutorials never cost hearts');
  });
}

test('tutorial wins are recorded without counting as solved levels', () => {
  let p = emptyProgress();
  p = recordWin(p, { mode: 'tutorial', levelNumber: 1, levelId: 'T1', timeMs: 1 });
  assert.equal(p.tutorialsDone, 1);
  p = recordWin(p, { mode: 'tutorial', levelNumber: 2, levelId: 'T2', timeMs: 1 });
  p = recordWin(p, { mode: 'tutorial', levelNumber: 1, levelId: 'T1', timeMs: 1 });
  assert.equal(p.tutorialsDone, 2, 'replaying tutorial 1 keeps the higher count');
  assert.equal(p.solvedCount, 0);
  assert.equal(p.currentLevel, 1);
});
