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
