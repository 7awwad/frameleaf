import test from 'node:test'
import assert from 'node:assert/strict'
import {recipe} from './public/print.js'

test('a revision retains the composition and title until explicitly changed',()=>{
  const original=recipe('Jade coast "Low Tide"')
  assert.deepEqual(recipe('night',original),{...original,palette:'Night'})
  assert.notEqual(recipe('remix',original).seed,original.seed)
  assert.equal(recipe('night').scene,undefined)
})

test('a saved text recipe is reproducible',()=>{
  const p=recipe('Ember dunes "Last Light"')
  assert.equal(p.title,'Last Light')
  assert.equal(p.scene,'Dunes')
  assert.deepEqual(p,recipe('Ember dunes "Last Light"'))
})
