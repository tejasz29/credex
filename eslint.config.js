import ts from 'typescript-eslint'
export default [{ignores:['public/app.js']},...ts.configs.recommended,{rules:{'no-unreachable':'error','no-constant-condition':'error'}}]
