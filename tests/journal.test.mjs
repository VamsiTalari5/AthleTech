import {test} from 'node:test'
import assert from 'node:assert/strict'
import {coach,summary} from '../journal.mjs'
test('short history',()=>assert.match(coach([2],'jump'),/5 more/))
test('lower shuttle time is better',()=>assert.match(coach([5,6,7,8,9,10],'shuttle'),/improving/))
test('scoped best',()=>assert.match(summary([{kind:'jump',value:77},{kind:'run',value:800}],'jump'),/Best 77 cm/))