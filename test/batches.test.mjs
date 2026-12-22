import test from 'node:test'
import assert from 'node:assert/strict'
import c from '../component/connector/files.json' with {type:'json'}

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
    assert.deepEqual(rows.items.required.sort(),['directory',o.id==='folder'?'folder':'handle','name'])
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
