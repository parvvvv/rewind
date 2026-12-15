const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d')
const video=document.querySelector('video'), slider=document.querySelector('input')
let frames=[], stream, timer, playing=false, live=false, marker=-1, version=0
const fields=['steps','expected','actual']
function paint(t){
  const qty=t>=2?2:1, bad=t>=4
  const box=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  const label=(s,x,y,size,color='#20332d')=>{
    ctx.fillStyle=color;ctx.font='600 '+size+'px system-ui';ctx.fillText(s,x,y)
  }
  box('#e2e9df',0,0,960,540)
  box('#fffef8',90,50,780,440)
  label('FIELD / Supply',135,112,26)
  label('DEMO CART',680,110,18)
  box('#eeae70',135,160,120,120)
  box('#385249',164,174,62,92)
  box('#f8e1b7',175,196,40,14)
  label('Pocket notebook',280,205,28)
  label('₹ 250 each',280,244,22)
  box(t>=2&&t<3?'#ffad85':'#eee',655,187,160,60)
  label('−    '+qty+'    +',676,227,28)
  box('#ddd',135,315,680,2)
  label(bad?'Charged':'Subtotal',135,372,26)
  label('₹ '+(bad?250:qty*250),705,372,30,bad?'#c34322':'#20332d')
  box('#20332d',135,402,680,58)
  label(bad?'Order confirmed':t>=3?'Processing…':'Checkout',165,440,24,'white')
  if(t<4){ctx.beginPath();ctx.arc(t<2.8?780:420,t<2.8?217:430,14,0,Math.PI*2);ctx.strokeStyle='#ff5a2a';ctx.lineWidth=6;ctx.stroke()}
}
function pause(){
  clearInterval(timer);playing=false;$('play').textContent='▶ Play'
}
function reset(){
  pause();version++;live=false
  stream?.getTracks().forEach(track=>track.stop());stream=null;video.srcObject=null
  frames=[];marker=-1;slider.max=slider.value=0
  slider.disabled=$('play').disabled=$('mark').disabled=$('save').disabled=true
  $('start').disabled=$('sample').disabled=false
  $('start').textContent='● Start tab capture'
  $('notice').textContent='';$('clock').textContent='00.0 / 20 s';$('status').textContent='○ READY'
  $('caption').textContent='Sample preview · Use a non-sensitive tab for capture. No audio.'
  fields.forEach(k=>$(k).value='');paint(0)
}
function pushFrame(time){
  frames.push({time,src:canvas.toDataURL('image/jpeg',0.77)})
  while(frames.length>100 || time-frames[0].time>=20000)frames.shift()
  $('clock').textContent=((time-frames[0].time)/1000).toFixed(1)+' / 20 s'
}
function render(i){
  slider.value=i
  const ticket=++version, img=new Image()
  img.onload=()=>{if(ticket===version)ctx.drawImage(img,0,0)}
  img.src=frames[i].src
  $('clock').textContent=seconds(i)+' / '+seconds(frames.length-1)+' s'
  $('caption').textContent=marker<0?'Scrub to the problem and mark it.':'⚑ Failure at '+seconds(marker)+' s · Scrub to adjust the marker.'
}
function seconds(i){return ((frames[i].time-frames[0].time)/1000).toFixed(1)}
function freeze(){
  pause();live=false;stream?.getTracks().forEach(track=>track.stop());video.srcObject=null
  if(!frames.length){reset();$('notice').textContent='No frames received. Try another tab or the sample.';return}
  $('status').textContent='◉ REVIEW';$('start').textContent='● Start tab capture'
  $('start').disabled=$('sample').disabled=true
  slider.max=frames.length-1
  slider.disabled=$('play').disabled=$('mark').disabled=$('save').disabled=false
  render(frames.length-1)
}
$('start').onclick=async()=>{
  if(live)return freeze()
  if(!navigator.mediaDevices?.getDisplayMedia){$('notice').textContent='Screen capture needs a supported desktop browser. Try the sample here.';return}
  const ticket=++version
  $('start').disabled=$('sample').disabled=true
  try{
    const source=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false})
    if(ticket!==version){source.getTracks().forEach(t=>t.stop());return}
    stream=source;video.srcObject=source;await video.play()
    if(ticket!==version)return
    live=true;source.getVideoTracks()[0].onended=()=>{if(live&&stream===source)freeze()}
    $('notice').textContent='';$('status').textContent='● CAPTURING'
    $('start').disabled=false;$('start').textContent='■ Freeze replay'
    $('caption').textContent='Return here and freeze, or use the browser’s Stop sharing control.'
    function grab(){
      if(video.readyState<2)return
      const w=video.videoWidth,h=video.videoHeight,scale=Math.min(960/w,540/h)
      ctx.fillStyle='#151b19';ctx.fillRect(0,0,960,540)
      ctx.drawImage(video,(960-w*scale)/2,(540-h*scale)/2,w*scale,h*scale)
      pushFrame(performance.now())
    }
    grab();timer=setInterval(grab,200)
  }catch(e){if(ticket===version){const draft=fields.map(k=>$(k).value);reset();fields.forEach((k,i)=>$(k).value=draft[i]);$('notice').textContent='Capture cancelled or blocked. Try again in a desktop tab or use the sample.'}}
}
$('sample').onclick=()=>{
  reset()
  for(let i=0;i<=30;i++){paint(i/5);pushFrame(i*200)}
  $('steps').value='Add a notebook, increase quantity to 2 and check out.'
  $('expected').value='Two notebooks at ₹250 each should cost ₹500.'
  $('actual').value='The subtotal shows ₹500 but checkout charges ₹250.'
  marker=20;freeze();$('status').textContent='◉ SAMPLE';$('play').click()
}
$('play').onclick=()=>{
  if(playing)return pause()
  if(+slider.value===frames.length-1)render(0)
  playing=true;$('play').textContent='Ⅱ Pause'
  function advance(){
    const i=+slider.value
    if(i>=frames.length-1)return pause()
    timer=setTimeout(()=>{render(i+1);advance()},frames[i+1].time-frames[i].time)
  }
  advance()
}
slider.oninput=()=>{pause();render(+slider.value)}
$('mark').onclick=()=>{pause();marker=+slider.value;$('notice').textContent='';render(marker)}
$('clear').onclick=()=>{if((live||frames.length||fields.some(k=>$(k).value))&&!confirm('Discard this session and notes?'))return;reset()}
$('save').onclick=()=>{
  pause()
  if(marker<0){$('notice').textContent='Mark the frame where the bug appears first.';return}
  $('notice').textContent=''
  const notes=fields.map(k=>'<h3>'+k.toUpperCase()+'</h3><div>'+($(k).value||'Unspecified').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</div>').join('')
  const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Rewind report</title>
  <style>body{max-width:900px;margin:4% auto;padding:16px;font:17px system-ui;background:#17251f;color:white}img,input{width:100%}button{padding:12px;background:coral;border:0;border-radius:6px}div{white-space:pre-wrap;overflow-wrap:anywhere}h3{color:coral;font-size:13px}</style>
  <h1>Rewind / Bug report</h1><img alt="Capture"><input type=range min=0 max=${frames.length-1} aria-label="Position">
  <button>Play from start</button> <button>⚑ Failure · ${seconds(marker)} s</button> <span></span>${notes}
  <script>
  const data=${JSON.stringify(frames)},s=document.querySelector('input'),b=document.querySelectorAll('button')
  let timer
  function show(i){
    clearTimeout(timer);s.value=i;document.images[0].src=data[i].src
    document.querySelector('span').textContent=((data[i].time-data[0].time)/1000).toFixed(1)+' s'
  }
  function run(i){show(i);if(data[i+1])timer=setTimeout(()=>run(i+1),data[i+1].time-data[i].time)}
  b[0].onclick=()=>run(0);b[1].onclick=()=>show(${marker});s.oninput=()=>show(+s.value);b[1].click()
  </script>`
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([html],{type:'text/html'}))
  link.download='rewind-report.html';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
reset()
