import {test} from 'node:test'
import assert from 'node:assert/strict'
import {shuttle} from '../shuttle.mjs'
const rows=[.2,.2,.2,.2,.2,.2,.3,.65,.45,.21].map((x,i)=>[i/8,...Array(33).fill(0),.5,x,.9,.5,x,.9])
test('out and back',()=>assert.equal(shuttle(rows),.38))
test('no return',()=>assert.equal(shuttle(rows.slice(0,-1)),null))