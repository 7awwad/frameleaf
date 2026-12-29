// A deterministic travel print. Store the recipe instead of the pixels.
export function recipe(text,prev={}){
  const s=text.toLowerCase()
  const title=text.match(/["“]([^"”]{1,46})["”]/)?.[1]
  const scene=/desert|dune|sand/.test(s)?'Dunes':/mountain|peak|alpine|forest/.test(s)?'Peaks':/sea|coast|ocean|shore|wave/.test(s)?'Coast':prev.scene
  const palette=/night|moon|indigo|dark/.test(s)?'Night':/sunset|ember|coral|warm|red/.test(s)?'Ember':/jade|green|mint|teal/.test(s)?'Jade':prev.palette||'Jade'
  const seed=prev.seed&&!/shuffle|remix|variation/.test(s)?prev.seed:[...text].reduce((a,b)=>Math.imul(a^b.codePointAt(0),16777619)>>>0,prev.seed||123)
  return {scene,palette,title:title||prev.title||scene,seed}
}
export function paint(canvas,r){
  canvas.width=1440;canvas.height=960
  const g=canvas.getContext('2d')
  const colors={
    Jade:['#e1eed8','#f8e8bf','#ed8a4d','#a1c7ac','#5e9c88','#206964','#103d40'],
    Night:['#141739','#675c99','#ffedbf','#7269a1','#48457d','#292953','#11132d'],
    Ember:['#f5b686','#ffdda2','#f25333','#ea855d','#c7533f','#8f3443','#42263b']
  }[r.palette]
  let seed=r.seed
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  function dot(x,y,w,h,color){
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI);g.fill()
  }
  function polygon(points,color){
    g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fillStyle=color;g.fill()
  }
  const sky=g.createLinearGradient(0,0,0,650)
  sky.addColorStop(0,colors[0]);sky.addColorStop(1,colors[1])
  g.fillStyle=sky;g.fillRect(0,0,1440,960)
  if(r.palette==='Night')for(let i=0;i<110;i++)dot(rand()*1440,rand()*490,rand()*2,1.5,'#fff7db')
  const cx=875+rand()*270
  dot(cx,338,163,163,colors[2])
  for(let j=0;j<10;j++)dot(rand()*1440,215+rand()*220,50+rand()*155,2+rand()*5,'#fff8d045')
  const coast=r.scene==='Coast'
  for(let n=0;n<4;n++){
    const phase=rand()*6.28, points=[[0,960]]
    for(let x=0;x<=1440;x+=4){
      const ridge=r.scene==='Peaks'?Math.abs(Math.sin(x/180+phase))*180+Math.sin(x/39)*25+rand()*12:r.scene==='Dunes'?87*Math.sin(x/230+phase)+27*Math.cos(x/138+phase):45*Math.sin(x/191+phase)+18*Math.cos(x/89)
      const y=(coast?470+n*83:463+n*92)-ridge
      points.push([x,y])
      if(n===3&&r.scene==='Peaks'&&rand()>.55){
        const h=30+rand()*68
        polygon([[x-14,y+9],[x,y-h],[x+14,y+9]],colors[6])
      }
    }
    polygon([...points,[1440,960]],colors[3+n])
    if(coast&&n===1){
      for(let j=0;j<120;j++)dot(cx+(rand()-.5)*270,503+rand()*140,rand()*46,1.8,'#fff0ba88')
      polygon([[401,560],[401,438],[337,560]],'#fff6de')
      polygon([[409,560],[409,476],[452,560]],colors[2])
      polygon([[327,566],[466,566],[440,582],[352,582]],colors[6])
    }
    if(coast||r.scene==='Dunes')for(let j=0;j<100;j++)dot(rand()*1440,510+n*86+rand()*170,rand()*47,1,'#ffffff25')
  }
  for(let i=0;i<26000;i++)dot(rand()*1440,rand()*960,rand()*1.5,1,'#fffaf324')
  g.fillStyle=r.palette==='Night'?'#fff5de':colors[6]
  g.font='bold 22px Arial';g.fillText('F R A M E L E A F     /     '+r.scene.toUpperCase(),75,93)
  g.font='94px Georgia';g.fillText(r.title,70,202,745)
  g.strokeStyle='#fff7e6cc';g.lineWidth=3;g.strokeRect(28,28,1384,904)
  g.fillStyle='#fff7e6';g.font='bold 22px Arial';g.fillText(r.palette.toUpperCase()+'     /     '+String(r.seed%10000).padStart(4,'0'),74,887)
  return canvas
}
