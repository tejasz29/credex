// Only loaded by integration tests. No outbound requests leave this process.
globalThis.fetch=async(url,options)=>{
 const body=JSON.parse(options.body)
 if(url==='https://api.resend.com/emails'){
  if(body.to[0]==='timeout@example.org')throw Error('timeout')
  return new Response(null,{status:body.text.includes('https://prefix.example/r/')?200:400})
 }
 if(url!=='https://api.openai.com/v1/responses')throw Error('unexpected URL')
 if(body.input==='timeout')throw Error('timeout')
 const lines=[{model:'GPT-6 Luna',task:'Chat',quality:'Good enough',requests:40000,
  input:100,output:20,prefix:0,delay:0,inferred:['input','output']}]
 const text=body.input==='invalid'?'{}':JSON.stringify({lines})
 return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text}]}]})
}
