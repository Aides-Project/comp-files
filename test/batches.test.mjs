import test from 'node:test'
import assert from 'node:assert/strict'
import c from '../component/connectors/files.json' with {type:'json'}

const op=id=>c.operations.find(o=>o.id===id)
test('Only copies, empty folders and moves can change files',()=>{
  const changes=c.operations.filter(o=>o.effects[0]!=='read')
  assert.deepEqual(changes.map(o=>[o.id,o.execution.action,o.effects]),[
    ['copy','create',['create']],['folder','create',['create']],['move','move',['update']]
  ])
  for(const o of changes){
    const rows=o.input.properties.items
    assert.equal(rows.minItems,1)
    assert.equal(rows.maxItems,32)
    assert.equal(rows.items.additionalProperties,false)
    assert.deepEqual(rows.items.required.toSorted(),['directory',o.id==='folder'?'folder':'handle','name'])
    assert.deepEqual(o.output,op('receipt').output)
  }
})
test('Planning and reconciliation are separate, read-only operations',()=>{
  for(const id of ['plan','receipt']){
    assert.equal(op(id).execution.profile.id,id)
    assert.deepEqual(op(id).effects,['read'])
  }
  assert.deepEqual(op('plan').input.properties.action.enum,['create','move'])
  assert.equal(op('receipt').input.properties.receipt.format,'uuid')
  assert.deepEqual(op('receipt').output.properties.items.items.properties.status.enum,['ok','unknown','pending'])
})
test('Only the manual view can inspect directory scope. Agent rules never write or disclose host names',()=>{
  for(const [id,profile] of [['scope','scope'],['location','scope'],['rename','rename'],['duplicates','duplicates']]){
    const o=op(id)
    assert.equal(o.execution.profile.id,profile)
    assert.equal(o.execution.action,'read')
    assert.deepEqual(o.effects,['read'])
    assert.equal(o.output.additionalProperties,false)
    const rows=o.output.properties.items
    assert.equal(rows.items.additionalProperties,false)
    if(profile==='scope'){
      assert.deepEqual(o.availability,['view'])
      assert.equal(rows.items.properties.handle,undefined)
    }else{
      assert.deepEqual(o.availability,['agent','view'])
      assert.equal(o.input.properties.handles.minItems,id==='rename'?1:2)
      assert.equal(o.input.properties.handles.maxItems,32)
      assert.equal(rows.items.properties.host,undefined)
      assert.equal(rows.items.properties.directory,undefined)
    }
  }
  assert.deepEqual(op('location').input.properties.summaryOnly.enum,[true])
  assert.deepEqual(op('rename').output.properties.proposals,op('move').input.properties.items)
  assert.deepEqual(c.operations.filter(o=>o.output.properties.proposals).map(o=>o.id),['rename'])
})
