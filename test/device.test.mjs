import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {test} from 'node:test'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connector/device.json' with {type:'json'}
import fixtures from './fixtures/contracts-device.json' with {type:'json'}

const operation = id => connector.operations.find(op => op.id === id)

test('Device grants never expand the host Skill or single-file pin', () => {
  assert.equal(manifest.minAidesVersion, '0.8.1')
  assert.deepEqual(manifest.connectors.map(c => c.id), ['files', 'pins', 'device'])
  assert.deepEqual(manifest.skills.map(s => s.requires), [['connector:files']])
  assert.deepEqual(manifest.widgets.map(w => w.requires), [['connector:pins']])
  assert.deepEqual(connector.resources, [{id:'apple', type:'resource'}])
  const routes = {
    read: ['browse','details','read'],
    execute: ['download','reveal','preview','open'],
    create: ['create']
  }
  assert.equal(connector.operations.length, Object.values(routes).flat().length)
  for (const [action, ids] of Object.entries(routes)) for (const id of ids) {
    const op = operation(id)
    assert.deepEqual(op.execution, {adapter:'host', capability:'apple', version:1, profile:{id:'apple.files'}, action})
    assert.deepEqual(op.availability, ['view'])
    assert.deepEqual(op.resources, ['apple'])
    assert.deepEqual(op.effects, action === 'execute' ? ['read','execute'] : [action])
    assert.equal(op.input.additionalProperties, false)
    assert.equal(op.output.additionalProperties, false)
    assert.deepEqual(op.input.required, Object.keys(op.input.properties))
    for (const expect of ['accept','deny']) {
      assert(fixtures.some(row => row.connector === 'device' && row.operation === id && row.expect === expect))
    }
  }
})

test('Bounded listing, explicit download and versioned display use metadata only', () => {
  const listing = operation('browse')
  assert.deepEqual(listing.input.required, ['folder','offset','limit','query'])
  assert.equal(listing.input.properties.limit.maximum, 100)
  assert.equal(listing.output.properties.items.maxItems, 100)
  const metadata = listing.output.properties.items.items
  assert.deepEqual(metadata, operation('details').output)
  assert.deepEqual(metadata, operation('download').output)
  assert.deepEqual(metadata.properties.status.enum,
    ['local','cloudOnly','downloading','pendingUpload','synced','conflict','error','unknown'])
  for (const op of connector.operations) {
    if (['read','create'].includes(op.id)) continue
    assert.doesNotMatch(JSON.stringify(op), /"(bytes|path|url|bookmark|credential|handle|script|application|command)"/)
  }
  for (const id of ['open','reveal','preview']) {
    assert.deepEqual(operation(id).input, operation('download').input)
    assert.deepEqual(operation(id).input.required, ['id','version'])
    assert.deepEqual(operation(id).output.required, ['status'])
    assert.deepEqual(operation(id).output.properties, {status:{type:'string',enum:['ok']}})
  }
})

test('Approved copy steps have matching byte, revision and digest limits', () => {
  const read = operation('read'), create = operation('create')
  assert.deepEqual(read.input, operation('preview').input)
  assert.deepEqual(create.input.required, ['folder','version','name','bytes','digest'])
  const data = read.output.properties
  assert.equal(data.size.maximum, 192 * 1024)
  assert.equal(data.bytes.maxLength, data.size.maximum * 4 / 3)
  for (const key of ['digest','version','bytes']) assert.deepEqual(create.input.properties[key], data[key])
  assert.deepEqual(create.output.properties.digest, data.digest)
  assert.deepEqual(create.output.properties.size, data.size)
  assert.deepEqual(create.output.properties.kind.enum, ['file'])
})

test('Check device fixtures with the shared CLI', {skip:!process.env.AIDES_COMPONENT_CLI}, () => {
  const out = execFileSync(process.execPath, [process.env.AIDES_COMPONENT_CLI, 'test', 'component',
    'test/fixtures/contracts-device.json','--json'], {encoding:'utf8'})
  assert.equal(JSON.parse(out).cases, fixtures.length)
})
