import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import c from '../component/connectors/files.json' with {type:'json'}
import cases from './fixtures/contracts.json' with {type:'json'}

test('Only the manual receive operation can request a transfer',()=>{
  for(const op of c.operations){
    assert.deepEqual(op.resources,['source'])
    assert.equal(op.execution.capability,'file')
    assert.equal(op.execution.version,1)
    assert.equal(op.execution.adapter,'host')
    for(const shape of [op.input,op.output])assert.equal(Object.hasOwn(shape.properties,'transfer'),op.id==='receive')
    assert.equal(op.input.additionalProperties,false)
    assert.deepEqual(op.availability,['preview','scope','location','receive'].includes(op.id)?['view']:['agent','view'])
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

test('Receive requires one listed handle and explicit transfer, returning metadata and a ticket only',()=>{
  const op=id=>c.operations.find(o=>o.id===id)
  const digest=op('digest'),receive=op('receive')
  assert.deepEqual(receive.execution,{adapter:'host',capability:'file',action:'read',version:1})
  assert.deepEqual(receive.effects,['read'])
  assert.deepEqual(digest.input.required,['handle'])
  assert.deepEqual(digest.output.required,['handle','name','size','mediaType','kind','digest'])
  for(const [key,transfer] of [['input',{type:'boolean',enum:[true]}],['output',{type:'string',minLength:64,maxLength:64}]]){
    const shape=digest[key]
    assert.deepEqual(receive[key],{...shape,additionalProperties:false,
      properties:{...shape.properties,transfer},required:[...shape.required,'transfer']})
  }
})
