import {test} from 'node:test'
import assert from 'node:assert/strict'
import {jump} from '../motion.mjs'
const frames=Array.from({length:36},(_,i)=>[i/30,...Array(45).fill(0),...Array(2).fill([i>=16&&i<31?.6:.8,.4,.9]).flat()])
test('half second jump',()=>assert.equal(jump(frames),30.6))
test('missing landing',()=>assert.equal(jump(frames.slice(0,28)),null))