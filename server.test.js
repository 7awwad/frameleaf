import {test} from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {studioServer} from './server.js'

async function local(t, agent){
  const server=studioServer(agent).listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>server.close())
  const origin='http://127.0.0.1:'+server.address().port
  const post=(body,source=origin)=>fetch(origin+'/turn',{
    method:'POST',headers:{origin:source,'content-type':'application/json'},body:JSON.stringify(body)
  })
  return {origin,post}
}

test('local server serves UI, rejects other origins and never serves credentials',async t=>{
  const {origin,post}=await local(t,null)
  assert.match(await (await fetch(origin)).text(),/Frameleaf/)
  assert.equal((await fetch(origin+'/.env')).status,404)
  assert.equal((await post({prompt:'tea'},'https://example.org')).status,403)
  assert.equal((await post({prompt:'tea'})).status,503)
})

test('one creation, a poll and a clarification deliver a video over HTTP',async t=>{
  const events=[]
  const frame={id:'r1',fal:{phase:'queued',conversation_id:'c1'},artifacts:[],final_artifacts:[],pending_inputs:[]}
  const {post}=await local(t,{responses:{
    create({input}){events.push(input);return frame},
    retrieve(id){
      events.push(id)
      return {...frame,fal:{...frame.fal,phase:'waiting_for_input'},
        pending_inputs:[{id:'req1',kind:'clarification',prompt:'What color?'}]}
    },
    answer(id,{input_request_id,answer}){
      events.push(id,input_request_id,answer.answers[0].text)
      return {...frame,fal:{...frame.fal,phase:'finished'},
        final_artifacts:[{files:[{mime_type:'video/mp4',url:'https://example.org/tea.mp4'}]}]}
    }
  }})
  const send=async data=>{const res=await post(data);assert.equal(res.status,200);return res.json()}
  const first=await send({prompt:'tea'})
  const next=await send({id:first.id})
  const last=await send({id:next.id,request:next.pending.id,answer:{
    kind:'answers',answers:[{question_id:'q',selected_option_ids:[],text:'green'}]
  }})
  assert.equal(last.phase,'finished')
  assert.equal(last.files[0].type,'video')
  assert.deepEqual(events,['tea','r1','r1','req1','green'])
})
