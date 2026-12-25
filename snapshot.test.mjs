import test from 'node:test'
import { DatabaseSync } from 'node:sqlite'
import {mkdtempSync,rmSync,mkdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
test('snapshot copies records and limits once and refuses to overwrite',t=>{
 const cwd=mkdtempSync(join(tmpdir(),'prefix-copy-'))
 t.after(()=>rmSync(cwd,{recursive:true,force:true}))
 const volume=join(cwd,'volume')
 mkdirSync(volume)
 const db=new DatabaseSync(join(cwd,'prefix.db'))
 db.exec("CREATE TABLE records (body TEXT); INSERT INTO records VALUES ('example'); CREATE TABLE limits (hits INTEGER); INSERT INTO limits VALUES (75)")
 db.close()
 const copy=()=>spawnSync(process.execPath,[resolve('ops/snapshot.mjs')],{cwd,env:{RAILWAY_VOLUME_MOUNT_PATH:volume}})
 const first=copy()
 assert.equal(first.status,0,first.stderr.toString())
 assert.notEqual(copy().status,0)
 const result=new DatabaseSync(join(volume,'prefix.db'),{readOnly:true})
 assert.equal(result.prepare('SELECT hits FROM limits').get().hits,75)
 assert.equal(result.prepare('SELECT body FROM records').get().body,'example')
 result.close()
})

test('pre-release verification detects changed rows without exposing private values',t=>{
 const cwd=mkdtempSync(join(tmpdir(),'prefix-drift-'))
 t.after(()=>rmSync(cwd,{recursive:true,force:true}))
 const volume=join(cwd,'volume')
 mkdirSync(volume)
 const db=new DatabaseSync(join(cwd,'prefix.db'))
 db.exec("CREATE TABLE records (id TEXT PRIMARY KEY,body TEXT); INSERT INTO records VALUES ('lead:1','first@example.org'); CREATE TABLE limits (id TEXT PRIMARY KEY,hits INTEGER); INSERT INTO limits VALUES ('day',1)")
 const run=(...args)=>spawnSync(process.execPath,[resolve('ops/snapshot.mjs'),...args],{cwd,env:{RAILWAY_VOLUME_MOUNT_PATH:volume},encoding:'utf8'})
 assert.equal(run().status,0)
 assert.equal(run('--verify-only').status,0)
 db.exec("UPDATE records SET body='private@example.org'")
 const changed=run('--verify-only')
 assert.notEqual(changed.status,0)
 assert.doesNotMatch(changed.stdout+changed.stderr,/@example.org/)
 db.exec("UPDATE records SET body='first@example.org'; UPDATE limits SET hits=2")
 assert.notEqual(run('--verify-only').status,0)
 db.close()
})
