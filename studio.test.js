import test from 'node:test'
import assert from 'node:assert/strict'
import {handle} from './studio.js'
const result={id:'r1',fal:{phase:'finished',conversation_id:'c1'},output_text:'Ready',pending_inputs:[],artifacts:[],final_artifacts:[{files:[{mime_type:'image/jpeg',url:'https://cdn.example/tea.jpg'},{mime_type:'image/png',url:'javascript:bad'}]}]}
test('new prompt returns only HTTPS media',async()=>{
  const r=await handle({create:async x=>{assert.equal(x.input,'Tea');return result}},{prompt:'Tea'})
  assert.deepEqual(r.files,[{url:'https://cdn.example/tea.jpg',type:'image'}])
})
test('URL reference keeps conversation',async()=>{
  await handle({create:async x=>{assert.equal(x.conversation,'c1');assert.equal(x.input[0].content[1].type,'input_image');return result}},{prompt:'Edit',image:'https://example.org/p.jpg',conversation:'c1'})
})
test('recovery retrieves without generating twice',async()=>{
  const r=await handle({retrieve:async id=>({...result,id,pending_inputs:[{id:'p'}]})},{id:'r2'})
  assert.equal(r.pending.id,'p')
})
test('approval rejection goes to existing response',async()=>{
  await handle({answer:async(id,data)=>{assert.equal(id,'r1');assert.equal(data.answer.decision,'reject');return result}},{id:'r1',request:'p',answer:{kind:'approval',decision:'reject'}})
})
test('bad inputs never reach fal',async()=>{
  for(const input of [{prompt:' '},{prompt:'test',image:'file:///a'},{id:'../bad'}])await assert.rejects(handle({},input),RangeError)
})
