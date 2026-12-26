// Only loaded by integration tests. No outbound requests leave this process.
globalThis.fetch=async(url,options)=>{
 const body=JSON.parse(options.body)
 if(url==='https://api.resend.com/emails'){
  if(body.to[0]==='timeout@example.org')throw Error('timeout')
  return new Response(null,{status:body.text.includes('https://prefix.example/r/')?200:400})
 }
 if(url!=='https://api.groq.com/openai/v1/chat/completions')throw Error('unexpected URL')
 if(body.messages[1].content==='timeout')throw Error('timeout')
 const lines=[{model:'GPT-6 Luna',task:'Chat',quality:'Good enough',requests:40000,
  input:100,output:20,prefix:0,delay:0,inferred:['input','output']}]
 const text=body.messages[1].content==='invalid'?'{}':JSON.stringify({lines})
 return Response.json({choices:[{finish_reason:'stop',message:{content:text}}]})
}
