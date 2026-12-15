import {test} from 'node:test'
import assert from 'node:assert/strict'
import {samples,addScore} from '../demo.mjs'
test('demo writes stay separate from examples',()=>{
 const initial=samples()
 const next=addScore(initial,'jump',43)
 assert.equal(next[0].value,43)
 assert.ok(initial.every(row=>row.sample))
 assert.equal(samples().length,next.length-1)
})