import test from 'node:test'
import assert from 'node:assert/strict'
import { monthlyCost } from './cost.mjs'
test('separates input and output rates', () => assert.equal(monthlyCost(1000,1000,500,2,6),5))
test('rejects negative volumes', () => assert.throws(() => monthlyCost(-1,1,1,1,1), RangeError))
