import {recipe,paint} from './print.js'
const $=s=>document.querySelector(s)
const thread=$('section'), prompt=$('textarea'), image=$('input'), notice=$('#notice')
const projects=JSON.parse(localStorage.getItem('frameleaf')||'[]')
let current=projects[0]||{turns:[]},busy=false
function el(parent,tag,text='',cls=''){
  const e=document.createElement(tag)
  e.textContent=text
  e.className=cls
  parent.append(e)
  return e
}
function button(parent,text,action,cls){
  const b=el(parent,'button',text,cls)
  b.type='button'
  b.onclick=action
  return b
}
function save(){
  try{localStorage.setItem('frameleaf',JSON.stringify(projects))}
  catch{notice.textContent='Browser storage full. History may disappear on refresh.'}
}
const mode=$('#mode')
const local=location.hostname==='127.0.0.1'
const hostedHelp='Run the repository locally with your own fal AGENT key to use this mode. Poster lab works here without a key.'
function openProject(p){
  if(busy)return
  current=p
  mode.value=p.mode||'fal'
  const print=mode.value==='print'
  $('#attach').hidden=print
  prompt.placeholder=print?'Try a coast, peaks or dunes. Add a palette and a title in quotes…':'Describe an image or video, or ask for a change…'
  notice.textContent=print?'Drawn here in your browser with code. No AI or credits used.':local?'Uses fal credits. Prompts and references go to fal.':hostedHelp
  prompt.value=image.value=''
  image.hidden=true
  render()
}
$('#new').onclick=()=>openProject({turns:[],mode:mode.value})
mode.onchange=$('#new').onclick
$('#attach').onclick=()=>{image.hidden=!image.hidden;if(image.hidden)image.value='';else image.focus()}
function ask(parent,turn){
  const {pending:p,id}=turn
  el(parent,'p',p.prompt)
  const reply=answer=>run(turn,{id,request:p.id,answer})
  if(p.kind==='approval'){
    for(const decision of p.accepted_answers)
      button(parent,decision==='approve'?'Approve · may use credits':'Reject',()=>reply({kind:'approval',decision}))
    return
  }
  const form=el(parent,'form')
  for(const q of p.questions){
    el(form,'p',q.text)
    for(const opt of q.options){
      const label=el(form,'label'),box=el(label,'input')
      box.type=q.multiple?'checkbox':'radio'
      box.name=q.id
      box.value=opt.id
      label.append(' '+opt.label)
    }
    if(q.allow_text){
      const input=el(form,'input')
      input.type='text'
      input.name='custom-'+q.id
      input.placeholder='Your answer'
    }
  }
  el(form,'button','Continue','answer')
  form.onsubmit=e=>{
    e.preventDefault()
    const fields=new FormData(form)
    const answers=p.questions.map(q=>({question_id:q.id,selected_option_ids:fields.getAll(q.id),text:fields.get('custom-'+q.id)?.trim()||undefined}))
    if(answers.some(a=>!a.text&&!a.selected_option_ids.length)){notice.textContent='Please answer each question.';return}
    reply({kind:'answers',answers})
  }
}
function render(){
  $('nav').replaceChildren()
  for(const p of projects)button($('nav'),p.turns[0].prompt,()=>openProject(p),p===current?'active':'')
  thread.replaceChildren()
  if(!current.turns.length){
    if(mode.value==='print'){
      el(thread,'h1','Where to next?')
      el(thread,'p','Pick a landscape to start. Change the palette, rename your print or remix the view.')
      const gallery=el(thread,'div','','gallery')
      for(const sample of ['Jade coast "Low Tide"','Ember dunes "Drift"','Night peaks "Blue Hour"']){
        const b=button(gallery,'',()=>{prompt.value=sample;prompt.focus()},'sample')
        paint(el(b,'canvas'),recipe(sample))
        el(b,'span',sample.split(' "')[0]+' ↗')
      }
    }else{
    el(thread,'h1','What do you see?')
    el(thread,'p','Start with a subject, a setting and a little direction. Try a brief below.')
    for(const text of ['Create a studio photo of a jade teapot in warm afternoon light.','Make a short video of a paper boat drifting through a rain puddle.'])
      button(thread,text,()=>{prompt.value=text;prompt.focus()},'example')
    if(!local){
      const help=el(thread,'a','Open source and local setup ↗')
      help.href='https://github.com/7awwad/frameleaf'
      help.target='_blank'
      help.rel='noopener noreferrer'
    }
    }
  }
  for(const t of current.turns){
    el(thread,'div',t.prompt,'user')
    const a=el(thread,'article',t.text||'')
    if(t.print){
      const canvas=paint(el(a,'canvas'),t.print)
      canvas.setAttribute('aria-label',t.print.title+' · '+t.print.palette+' '+t.print.scene)
      button(a,'Download PNG',()=>{
        const link=document.createElement('a')
        link.download='Frameleaf-'+t.print.scene+'.png'
        link.href=canvas.toDataURL()
        link.click()
      },'answer')
      for(const label of ['Jade','Ember','Night','Remix'])button(a,label,()=>makePrint(label,t.print))
    }
    for(const f of t.files||[]){
      const m=el(a,f.type==='video'?'video':'img')
      m.src=f.url
      if(f.type==='video')m.controls=true
      else m.alt=t.prompt
      const link=el(a,'a','Open original ↗')
      link.href=f.url
      link.target='_blank'
      link.rel='noopener noreferrer'
    }
    if(t.error)el(a,'p',t.error)
    else if(t.pending&&!busy)ask(a,t)
    else if(t.phase!=='finished'){
      if(busy)el(a,'p',t.phase==='queued'?'Queued…':'Working on your brief…')
      else if(t.id)button(a,'Check progress',()=>run(t,{id:t.id}))
    }
  }
  const last=current.turns.at(-1)
  $('#send').disabled=busy||!!(last&&!last.error&&last.phase!=='finished')
  $('#new').disabled=busy
  mode.disabled=busy
  if(!local&&mode.value==='fal')$('#send').disabled=true
  thread.scrollTop=thread.scrollHeight
}
function makePrint(text,base=current.turns.at(-1)?.print){
  const print=recipe(text,base)
  if(!print.scene){
    notice.textContent='Choose coast, dunes or peaks. Put your title in quotes, for example: Jade coast "Malabar".'
    return
  }
  if(!projects.includes(current))projects.unshift(current)
  current.turns.push({prompt:text,phase:'finished',print})
  prompt.value=''
  notice.textContent='Print saved in this browser. Try “Night”, “Remix” or a new title in quotes.'
  save()
  render()
}
async function run(turn,data){
  if(busy)return
  busy=true
  render()
  notice.textContent='Connecting to fal…'
  try{
    while(true){
      const res=await fetch('/turn',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
      const next=await res.json()
      if(!res.ok){notice.textContent=next.error;break}
      if(!current.turns.includes(turn)){
        current.turns.push(turn)
        if(!projects.includes(current))projects.unshift(current)
        prompt.value=image.value=''
        image.hidden=true
      }
      Object.assign(turn,{pending:null,error:null},next)
      current.conversation=next.conversation
      save()
      if(next.error||next.pending||next.phase==='finished'){
        notice.textContent=next.error?'Check your fal dashboard before retrying.':next.pending?'Review the request above.':'Save originals before their temporary URLs expire. New requests use fal credits.'
        break
      }
      render()
      notice.textContent='Generation in progress. You can reopen this project later.'
      await new Promise(resolve=>setTimeout(resolve,2400))
      data={id:turn.id}
    }
  }catch{notice.textContent='Connection interrupted. Check existing results before resending.'}
  finally{busy=false;render()}
}
$('#compose').onsubmit=e=>{
  e.preventDefault()
  if(!prompt.value.trim()||$('#send').disabled)return
  if(mode.value==='print')return makePrint(prompt.value.trim())
  const turn={prompt:prompt.value.trim()}
  run(turn,{...turn,image:image.value.trim(),conversation:current.conversation})
}
openProject(projects[0]||{turns:[],mode:local?'fal':'print'})
