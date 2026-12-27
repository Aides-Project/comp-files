import assert from 'node:assert/strict'
import {test} from 'node:test'
import {spawnSync} from 'node:child_process'
import {cpSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import files from '../component/connectors/files.json' with {type:'json'}
import organizer from '../component/views/organizer.json' with {type:'json'}
import locations from '../component/views/locations.json' with {type:'json'}
import pin from '../component/widgets/pinned.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import samples from './fixtures/contracts-chat.json' with {type:'json'}

const op = id => files.operations.find(o => o.id===id)
const results = nodes => nodes.flatMap(n => n.type==='result' ? [n] : results(n.children??[]))

test('Only selected local host plan and comparison results can supply Files chat tables',()=>{
  assert.deepEqual(organizer.chat,[
    {mode:'summary',connector:'files',operation:'plan',layout:'table',fields:['items.index','items.source','items.name','items.status']},
    {mode:'summary',connector:'files',operation:'compare',layout:'table',fields:['source','otherName','equal']}
  ])
  assert.equal(locations.chat,undefined)
  assert.equal(pin.chat,undefined)
  for(const {operation,fields} of organizer.chat){
    const source=op(operation)
    assert.deepEqual(source.execution,{adapter:'host',capability:'file',action:'read',version:1,profile:{id:operation}})
    assert.deepEqual(source.effects,['read'])
    assert.deepEqual(source.resources,['source'])
    assert.deepEqual(source.availability,['agent','view'])
    assert.equal(source.output.additionalProperties,false)
    const action=organizer.actions.find(a=>a.operation===operation)
    const result=results(organizer.layout).find(r=>r.action===action.id)
    const leaves=fields.map(f=>f.split('.').at(-1))
    assert.deepEqual(result.fields,leaves)
    for(const locale of [en,zh]){
      const label=ref=>assert.ok(locale[ref.slice('@l10n:'.length)]?.trim(),ref)
      label(organizer.emptyState)
      label(organizer.errorState)
      label('@l10n:connector.files.name')
      for(const leaf of leaves) label(result.columns[leaf].label)
      for(const status of op('plan').output.properties.items.items.properties.status.enum) label('@l10n:ui.status.'+status)
    }
  }
})

test('Preview preserves one index per target and compares only the named pair',()=>{
  const [plan,different,equal,folder,denied]=samples
  const rows=plan.output.items
  assert.equal(rows.length,plan.input.items.length)
  assert.deepEqual(rows.map(r=>r.index),[0,1])
  for(const row of rows) assert.equal(row.name,plan.input.items[row.index].name)
  assert.deepEqual(rows.map(r=>r.status),['ready','conflict'])
  assert.deepEqual(rows.map(r=>r.source),[different.output.source,different.output.otherName])
  assert.equal(different.output.equal,false)
  assert.equal(equal.output.equal,true)
  assert.equal(folder.output.items[0].source,undefined)
  assert.equal(denied.output.items[0].source,undefined)
  assert.equal(op('plan').output.properties.items.items.additionalProperties,false)
  assert.deepEqual(op('compare').output.required,['equal'])
  assert.deepEqual(op('plan').output.properties.items.items.required,['index','name','status'])
})

test('CLI blocks forged card fields and borrowed View and device access',t=>{
  const cli=process.env.AIDES_COMPONENT_CLI||'.aides-tools/cli/index.mts'
  const root=mkdtempSync(join(tmpdir(),'files-chat-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const dir=join(root,'component')
  cpSync(new URL('../component/',import.meta.url),dir,{recursive:true})
  function inspect(ok){
    const run=spawnSync(process.execPath,[cli,'inspect',dir,'--json'],{encoding:'utf8'})
    assert.equal(run.status,ok?0:1,run.stderr)
    return JSON.parse(ok?run.stdout:run.stderr)
  }
  const result=inspect(true)
  assert.deepEqual(result.chatPages,['views/organizer.json'])
  assert.equal(result.hostRequirements.chatSummary,1)
  assert.equal(result.hostRequirements.widgetPresentation,1)
  for(const changes of [
    {fields:['items.handle']},{fields:['items.directory']},{fields:['items.path']},
    {operation:'preview',fields:['name']},{operation:'receive',fields:['transfer']},
    {connector:'device',operation:'browse',fields:['items.name']},{autoRun:true}
  ]){
    const chat=[{...organizer.chat[0],...changes}]
    writeFileSync(join(dir,'views','organizer.json'),JSON.stringify({...organizer,chat}))
    assert.match(inspect(false).field,/views\/organizer\.json.*chat/)
  }
})
