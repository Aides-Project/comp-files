import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,cpSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import page from '../component/views/organizer.json' with {type:'json'}
import widget from '../component/widgets/pinned.json' with {type:'json'}
import pin from '../component/connector/pins.json' with {type:'json'}
import manifest from '../component/component.json' with {type:'json'}

test('Automatic loads list metadata only. The pin is on a separate widget-only connection',()=>{
  assert.deepEqual(page.dataSources.map(s=>s.operation),['files'])
  assert.deepEqual(manifest.widgets[0].requires,['connector:pins'])
  assert.deepEqual(manifest.views[0].requires,['connector:files'])
  assert.deepEqual(widget.dataSources,[{id:'pin',operation:'pinned',input:{}}])
  assert.deepEqual(widget.layout[0].fields,['name','size','mediaType'])
  assert.equal(widget.actions,undefined)
  assert.equal(pin.operations.length,1)
  const [op]=pin.operations
  assert.deepEqual(op.availability,['widget'])
  assert.equal(op.execution.action,'list')
  assert.deepEqual(op.execution.profile,{id:'pinned'})
  assert.deepEqual(op.input.properties,{})
  assert.deepEqual(Object.keys(op.output.properties),['items'])
  const rows=op.output.properties.items
  assert.equal(rows.minItems,1)
  assert.equal(rows.maxItems,1)
  assert.deepEqual(Object.keys(rows.items.properties),widget.layout[0].fields)
  assert.deepEqual(rows.items.required,widget.layout[0].fields)
  for(const shape of [op.input,op.output,rows.items])assert.equal(shape.additionalProperties,false)
})
test('Each write has an identical bounded plan, relative targets and a per-row result',()=>{
  const controls=nodes=>nodes.flatMap(n=>[n,...controls(n.children??[])])
  const layout=controls(page.layout)
  for(const a of page.actions){
    assert(layout.some(n=>n.type==='button'&&n.action===a.id))
    if(!['copy','move','folder'].includes(a.operation))continue
    const plan=page.actions.find(p=>p.id==='check'+a.id)
    assert.equal(plan.operation,'plan')
    assert.equal(plan.input.action,a.operation==='move'?'move':'create')
    assert.deepEqual(plan.input.items,a.input.items)
    for(const item of a.input.items)assert.equal(item.directory,'$data.files.directory')
    for(const id of [a.id,plan.id]){
      const result=layout.find(n=>n.type==='result'&&n.action===id)
      assert.deepEqual(result.fields.slice(0,3),['index','name','status'])
    }
  }
})
test('English and Chinese cover every visible page message',()=>{
  assert.deepEqual(Object.keys(en).sort(),Object.keys(zh).sort())
  for(const [,key] of JSON.stringify([page,widget]).matchAll(/@l10n:([^"]+)/g)){
    assert.ok(en[key]?.trim()&&zh[key]?.trim(),key)
  }
})
test('A partial third locale packages with English fallback coverage',{skip:!process.env.AIDES_COMPONENT_CLI},t=>{
  const dir=mkdtempSync(join(tmpdir(),'files-locale-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  cpSync(new URL('../component/',import.meta.url),join(dir,'component'),{recursive:true})
  writeFileSync(join(dir,'component/locales/fr.json'),JSON.stringify({'component.name':'Fichiers'}))
  const run=(...args)=>JSON.parse(execFileSync(process.execPath,[process.env.AIDES_COMPONENT_CLI,...args,'--json'],{cwd:dir,encoding:'utf8'}))
  const missing=run('locales','component').locales.coverage.fr.missing
  assert.equal(missing.length,Object.keys(en).length-1)
  assert.ok(missing.includes('widget.access'))
  const pkg=run('package','component','dist')
  const zip=join('dist',pkg.filename)
  assert.equal(run('verify',zip,zip+'.sha256').sha256,pkg.sha256)
})
