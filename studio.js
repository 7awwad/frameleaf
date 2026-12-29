const id = v => typeof v==='string' && /^[a-zA-Z0-9_.:-]{1,200}$/.test(v)
const safe = v => {
  try { const u=new URL(v); return u.protocol==='https:' && !u.username && !u.password }
  catch { return false }
}
export async function handle(api, body){
  let r
  if(body.id){
    if(!id(body.id))throw new RangeError()
    if(body.answer){
      if(!id(body.request) || !['answers','approval'].includes(body.answer.kind))throw new RangeError()
      r=await api.answer(body.id,{input_request_id:body.request,answer:body.answer})
    }else r=await api.retrieve(body.id)
  }else{
    const {prompt,image,conversation}=body
    if(typeof prompt!=='string'||!prompt.trim()||prompt.length>3000||
      (image&&!safe(image))||(conversation&&!id(conversation)))throw new RangeError()
    const input=image?[{role:'user',content:[{type:'input_text',text:prompt},{type:'input_image',image_url:image}]}]:prompt
    r=await api.create({input,conversation:conversation||undefined,fal:{
      on_ambiguity:'ask',generation_settings_overrides:{reviewBeforeGenerating:true}
    }})
  }
  const files=(r.final_artifacts.length?r.final_artifacts:r.artifacts)
    .flatMap(a=>a.files||[]).filter(f=>safe(f.url)&&/^(image|video)\//.test(f.mime_type))
    .map(f=>({url:f.url,type:f.mime_type.split('/')[0]}))
  const stopped=['failed','cancelled','incomplete'].includes(r.status)&&!r.pending_inputs.length
  return {id:r.id,conversation:r.fal.conversation_id,phase:r.fal.phase,
    text:r.output_text,files,pending:r.pending_inputs[0],
    error:r.error||r.fal.pending_submission||stopped?'The task stopped. Check fal activity and credit before trying again.':undefined}
}
