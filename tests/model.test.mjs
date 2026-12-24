import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../web/model.mjs';
test('only equivalent quarters',()=>assert.deepEqual(m.trend({'2027 Q1':5,'2026 Q1':3,'2027 Q2':6,'2025':40},'2027 Q1'),[['2026 Q1',3],['2027 Q1',5]]))
test('preserve suppression',()=>assert.equal(m.change(20,'Suppr.'),'No comparison'))
