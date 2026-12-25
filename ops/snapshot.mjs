// Run inside the currently deployed container before replacing it.
import { DatabaseSync } from 'node:sqlite'
import { realpathSync, existsSync, linkSync, unlinkSync, chmodSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

const volume = realpathSync(process.env.RAILWAY_VOLUME_MOUNT_PATH)
assert.notEqual(volume, '/')
const target = join(volume, 'prefix.db')
const verifyOnly=process.argv.includes('--verify-only')
if(verifyOnly) assert(existsSync(target),'Missing volume database')
else assert(!existsSync(target),'Existing volume database requires manual reconciliation')
const source = new DatabaseSync(realpathSync('prefix.db'))
const snapshot = verifyOnly ? target : join(volume, 'snapshot-' + randomUUID() + '.db')
const counts = db => ['records','limits'].map(table =>
  db.prepare('SELECT COUNT(*) AS n FROM '+table).get().n)
source.exec('BEGIN IMMEDIATE')
try {
  // Hold off concurrent writers while another read connection takes the copy.
  if(!verifyOnly){
    const reader = new DatabaseSync('prefix.db', { readOnly:true })
    try { reader.prepare('VACUUM INTO ?').run(snapshot) } finally { reader.close() }
    chmodSync(snapshot, 0o600)
  }
  const saved = new DatabaseSync(snapshot, { readOnly:true })
  try {
    assert.equal(saved.prepare('PRAGMA integrity_check').get().integrity_check,'ok')
    assert.deepEqual(counts(saved), counts(source))
  } finally { saved.close() }
  // Compare values in both directions without printing any report or lead data.
  source.prepare('ATTACH DATABASE ? AS copied').run(snapshot)
  for(const table of ['records','limits']){
    for(const [left,right] of [['main','copied'],['copied','main']]){
      const difference=source.prepare(
        'SELECT EXISTS(SELECT * FROM '+left+'.'+table+
        ' EXCEPT SELECT * FROM '+right+'.'+table+') AS changed'
      ).get()
      assert.equal(difference.changed,0,'Database changed in '+table+' — stop migration')
    }
  }
  if(!verifyOnly){
    linkSync(snapshot,target) // Refuses to replace an existing database.
    unlinkSync(snapshot)
  }
  console.log('Verified SQLite copy on attached volume', counts(source))
} finally {
  source.exec('ROLLBACK')
  source.close()
}
