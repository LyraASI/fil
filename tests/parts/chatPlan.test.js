import assert from 'node:assert/strict';
import test from 'node:test';
import { chatPlan } from '../../src/backend/chatPlan.js';

test('a reopened chat prices and confirms the option as edited on the card', async () => {
  const forest = { nodes: [{ name: 'Forest' }] };
  const desert = { nodes: [{ name: 'Desert', ar: '1:1' }] };
  const message = { id: 'reply', plan: { options: [forest, desert] } };
  const uploads = ['photo'];
  const refs = [{ id: 'sky' }];
  const bridge = {
    current: {
      rowsFor(m, plan, files, answers) {
        assert.equal(m, message);
        assert.ok(
          Array.isArray(plan.options),
          'expected the card’s plan options',
        );
        assert.equal(files, uploads);
        assert.equal(answers, refs);
        return plan.options.map((o) => o.nodes.map((n) => n.ar || 'auto'));
      },
    },
  };
  const open = (plan) => chatPlan(bridge, message, plan, uploads, 'prompt');
  const initial = open(message.plan);
  assert.equal(initial.plan, message.plan);
  assert.deepEqual(initial.rowsFor(refs), [['auto'], ['1:1']]);

  const draft = {
    options: [forest, { nodes: [{ name: 'Desert', ar: '3:2' }] }],
  };
  const edited = open(draft);
  assert.equal(edited.plan, draft);
  assert.deepEqual(edited.rowsFor(refs), [['auto'], ['3:2']]);

  // Add to canvas without starting a paid run.
  bridge.current = { apply: (...args) => args };
  assert.deepEqual(await edited.apply(1, [0], false, refs, false), [
    message,
    draft,
    uploads,
    1,
    [0],
    false,
    refs,
    'prompt',
    false,
  ]);
});
