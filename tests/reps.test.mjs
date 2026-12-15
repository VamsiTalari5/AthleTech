import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cycles,angle} from '../reps.mjs'
test('sit-up needs return',()=>assert.equal(cycles([125,55,55,125,50],true),1))
test('lost pose resets',()=>assert.equal(cycles([170,90,null,null,null,null,160]),0))
test('push-up',()=>assert.equal(cycles([155,85,160]),1))
test('insufficient confidence',()=>assert.equal(angle([0],'situps'),null))