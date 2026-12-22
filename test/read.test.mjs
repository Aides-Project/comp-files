import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import c from '../component/connector/files.json' with {type:'json'}
import cases from './fixtures/contracts.json' with {type:'json'}

test('Content is manual, scoped and never transferred',()=>{
  for(const op of c.operations){
    assert.deepEqual(op.resources,['source'])
    assert.equal(op.execution.capability,'file')
    assert.equal(op.execution.version,1)
    assert.equal(op.execution.adapter,'host')
    assert.ok(!Object.hasOwn(op.input.properties,'transfer'))
    assert.equal(op.input.additionalProperties,false)
    assert.deepEqual(op.availability,['preview','scope','location'].includes(op.id)?['view']:['agent','view'])
  }
  const profile=id=>c.operations.find(o=>o.id===id).execution.profile?.id
  assert.equal(profile('compare'),'compare')
  assert.equal(profile('digest'),undefined)
})
test('Every operation has a positive and negative host contract',()=>{
  for(const op of c.operations) for(const expect of ['accept','deny']){
    assert.ok(cases.some(row=>row.connector==='files'&&row.operation===op.id&&row.expect===expect),op.id)
  }
})
test('Pinned CLI checks every case',{skip:!process.env.AIDES_COMPONENT_CLI},()=>{
  const output=execFileSync(process.execPath,[process.env.AIDES_COMPONENT_CLI,'test','component','test/fixtures/contracts.json','--json'],{encoding:'utf8'})
  assert.equal(JSON.parse(output).cases,cases.length)
})
