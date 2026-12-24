import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { inspectSkill, render, sample, tests, validate } from '../anchoris.mjs';
const read = name => readFileSync(new URL('../'+name,import.meta.url),'utf8');
test('reference implementation regression suite', () => tests());
test('published evidence fixture matches module and preserves contradictory sources', () => {
  const disk = JSON.parse(read('example.json'));
  assert.deepEqual(disk,sample);
  assert.equal(new Set(disk.evidence.map(e=>e.sourceId)).size,2);
  assert.equal(validate(disk).used,disk.evidence.reduce((n,e)=>n+Buffer.byteLength(e.excerpt),0));
  assert.match(render(disk),/page 2/);
  assert.match(render(disk),/message 4/);
});
test('catalog contains only released, bundled free instructions', () => {
  const catalog = JSON.parse(read('skills/catalog.json'));
  assert.equal(catalog.schemaVersion,2);
  assert.equal(catalog.skills.length,8);
  const ids = new Set();
  for(const item of catalog.skills){
    assert.equal(item.access,'free');
    assert.equal(item.distribution,'bundled');
    assert.equal(item.stage,'released');
    assert.equal(item.runtime,'instructions');
    assert.equal(item.publisherId,'anchoris');
    assert.equal(inspectSkill(read('skills/'+item.id+'/SKILL.md')).name,item.id);
    assert.ok(!ids.has(item.id));
    ids.add(item.id);
  }
  assert.deepEqual(readdirSync(new URL('../skills/',import.meta.url),{withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>e.name).sort(),[...ids].sort());
});
