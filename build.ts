import {readFileSync,writeFileSync} from 'node:fs'
import ts from 'typescript'

// Only emit the browser entry point. Its imports from the engine are type-only.
const source=readFileSync('client/app.ts','utf8')
const {outputText}=ts.transpileModule(source,{
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}
})
writeFileSync('public/app.js',outputText)
