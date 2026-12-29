import test from 'node:test'
import assert from 'node:assert/strict'
import {createFalClient} from '@fal-ai/client'
import {handle} from './studio.js'

// Exercise the installed SDK, replacing its HTTP transport at the network boundary.
test('fal SDK encodes review settings and maps the selected media artifact',async()=>{
  const calls=[]
  const api=createFalClient({credentials:'local-test-only',fetch:async(url,opts)=>{
    calls.push({url:String(url),body:JSON.parse(opts.body)})
    return Response.json({
      id:'res_1',status:'completed',object:'response',error:null,usage:null,
      output:[{id:'pic',type:'fal.artifact',kind:'media',media_type:'image',revision:1,
        files:[{role:'original',url:'https://example.org/test.png',mime_type:'image/png'}]}],
      fal:{phase:'finished',sequence_number:2,conversation_id:'chat_1',pending_input_ids:[],final_artifact_ids:['pic']}
    })
  }}).agent.responses
  const result=await handle(api,{prompt:'Draw a blue cup'})
  assert.equal(calls.length,1)
  assert.match(calls[0].url,/\/responses$/)
  assert.equal(calls[0].body.fal.generation_settings_overrides.reviewBeforeGenerating,true)
  assert.equal(result.conversation,'chat_1')
  assert.deepEqual(result.files,[{type:'image',url:'https://example.org/test.png'}])
})
