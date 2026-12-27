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
import pin from '../component/connectors/pins.json' with {type:'json'}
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
test('All three sizes preview the same synthetic pin without a file reference',()=>{
  assert.equal(widget.size,'medium')
  const {version,variants,sample}=widget.widgetPresentation
  assert.equal(version,1)
  assert.deepEqual(variants,{small:{maxRows:1},medium:{maxRows:3},large:{maxRows:6}})
  for(const [locale,filename] of [[en,'Agenda.pdf'],[zh,'会议议程.pdf']]){
    const rows=sample.rows.map(row=>{
      assert.deepEqual(Object.keys(row).sort(),['title','value'])
      return [row.title,row.value].map(ref=>{
        assert.match(ref,/^@l10n:/)
        return locale[ref.slice('@l10n:'.length)]
      })
    })
    assert.deepEqual(rows.slice(0,variants.small.maxRows),[[filename,'428 KB']])
    assert.deepEqual(rows,[[filename,'428 KB'],[locale['column.mediaType'],'PDF']])
  }
})
test('Each write has an identical bounded plan, relative targets and a per-row result',()=>{
  const controls=nodes=>nodes.flatMap(n=>[n,...controls(n.children??[])])
  const layout=controls(page.layout)
  for(const a of page.actions){
    assert(layout.some(n=>n.type==='button'&&n.action===a.id))
    if(!['copy','move','folder'].includes(a.operation))continue
    if(a.id==='applyrule'){
      assert.equal(a.operation,'move')
      assert.deepEqual(a.input,{items:'$result.proposals'})
      assert.deepEqual(layout.find(n=>n.type==='result'&&n.action===a.id).fields,['index','name','status','digest'])
      continue
    }
    const plan=page.actions.find(p=>p.id==='check'+a.id)
    assert.equal(plan.operation,'plan')
    assert.equal(plan.input.action,a.operation==='move'?'move':'create')
    assert.deepEqual(plan.input.items,a.input.items)
    for(const item of a.input.items)assert.equal(item.directory,'$data.files.directory')
    for(const id of [a.id,plan.id]){
      const result=layout.find(n=>n.type==='result'&&n.action===id)
      if(id===plan.id){
        const fields=a.operation==='folder'?['index','name','status']:['index','source','name','status']
        assert.deepEqual(result.fields,fields)
        assert.equal(result.itemsKey,'items')
      }else assert.deepEqual(result.fields.slice(0,3),['index','name','status'])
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
test('Explicit scope, duplicate and rename actions keep handles out of rendered results',()=>{
  const nodes=items=>items.flatMap(n=>[n,...nodes(n.children??[])])
  const controls=nodes(page.layout)
  const input=id=>page.actions.find(a=>a.id===id).input
  const fields=id=>controls.find(n=>n.type==='result'&&n.action===id).fields
  assert.deepEqual(input('location'),{...input('scope'),summaryOnly:true})
  assert.deepEqual(fields('location'),['host','source','output','offset','more'])
  assert.deepEqual(fields('scope'),['name','status'])
  assert.deepEqual(page.state.selected,[])
  const selector=controls.find(n=>n.id==='selected')
  assert.equal(selector.type,'multiselect')
  assert.equal(selector.source,'files')
  assert.equal(selector.required,true)
  assert.deepEqual(selector.fields,['handle','name'])
  assert.deepEqual(input('duplicates'),{handles:'$state.selected'})
  assert.deepEqual(fields('duplicates'),['name','size','status','group','digest'])
  assert.deepEqual(input('rename'),{handles:'$state.selected',directory:'$data.files.directory',
    prefix:'$state.prefix',suffix:'$state.suffix',start:'$state.start'})
  assert.deepEqual(fields('rename'),['index','source','name','status'])
  assert.deepEqual(page.actions.filter(a=>JSON.stringify(a.input).includes('$result.')).map(a=>a.id),['applyrule'])
})

test('Only the bilingual save button requests a transfer from the current single selection',()=>{
  const controls=nodes=>nodes.flatMap(n=>[n,...controls(n.children??[])])
  const layout=controls(page.layout)
  assert.equal(page.state.first,'')
  assert.deepEqual(layout.find(n=>n.id==='first'),{
    type:'picker',id:'first',title:'@l10n:field.first',required:true,source:'files',fields:['handle','name']
  })
  const name='@l10n:action.receive'
  assert.deepEqual(page.actions.filter(a=>a.operation==='receive'||Object.hasOwn(a.input,'transfer')),[
    {id:'receive',operation:'receive',input:{handle:'$state.first',transfer:true},name}
  ])
  assert.deepEqual(layout.filter(n=>n.action==='receive'),[{type:'button',action:'receive',title:name}])
  assert.equal(en['action.receive'],'Save a copy on this Mac…')
  assert.equal(zh['action.receive'],'在这台 Mac 上另存副本…')
  assert.doesNotMatch(JSON.stringify([page.dataSources,page.state,widget]),/receive|transfer/)
})
