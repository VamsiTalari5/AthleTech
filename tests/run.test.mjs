import {test} from 'node:test'
import assert from 'node:assert/strict'
import {track} from '../run.mjs'
const fix=(latitude,accuracy=5)=>({timestamp:latitude*50000000,coords:{latitude,longitude:0,accuracy}})
const start=track({meters:0},fix(0))
test('GPS meters',()=>assert.equal(Math.round(track(start,fix(.0001)).meters),11))
test('poor GPS discarded',()=>assert.equal(track(start,fix(.0001,50)),start))