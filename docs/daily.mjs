import {calendar,day,bands,gold,reflection,band,iso,eastern} from './calendar.mjs';
import {start,years,caption} from './config.mjs';

const $=selector=>document.querySelector(selector);
const canvas=$('canvas'), ctx=canvas.getContext('2d'), input=$('input');
const today=eastern();
const {rows,passed,total,percent,birth,now}=calendar(start,years,today);
$('blockquote').textContent=reflection;
$('#stamp').textContent=today+' · '+caption;
$('strong').textContent=percent+'%';
$('p').textContent=years+' 年里已度过 '+passed.toLocaleString()+' 天，剩余 '+(total-passed).toLocaleString()+' 天。';
$('nav').innerHTML=bands.map(([age,name,color,future],i)=>{
  const end=(bands[i+1]?.[0]??years)-1;
  return `<span style="color:${color}"><i style="background:linear-gradient(90deg,${color} 50%,${future} 50%)"></i>${name}　${age}–${end} 岁</span>`;
}).join('')+`<span>亮色为过去，暗色为未来</span><span style="color:${gold}">◆ 今天</span>`;
input.min=start;
input.max=iso(birth+(total-1)*day);
const left=91,step=4,h=19,w=left+366*step+2;
canvas.width=w*2;
canvas.height=years*h*2;
ctx.scale(2,2);
ctx.font='14px system-ui';
function draw(row,selected){
  const {age,from,length,color}=row;
  const y=age*h;
  ctx.clearRect(0,y,w,h);
  ctx.fillStyle=color;
  if(age===band(age)[0])ctx.fillText(band(age)[1],0,y+14);
  if(age%5===0||age===band(age)[0]||age===years-1)ctx.fillText(age+'岁',45,y+14);
  for(let i=0;i<length;i++){
    const ms=from+i*day,x=left+i*step;
    ctx.fillStyle=ms===now?gold:ms<now?color:row.future;
    ctx.fillRect(x,y+2,3,15);
    if(ms===selected){
      ctx.strokeStyle='#ffffff';
      ctx.strokeRect(x-1,y+1,5,17);
    }
  }
}
rows.forEach(row=>draw(row));
let previous;
function show(ms,scroll=false){
  if(!Number.isFinite(ms)||ms<birth||ms>=birth+total*day)return;
  const row=rows.findLast(r=>r.from<=ms);
  if(previous)draw(previous);
  draw(row,ms);
  previous=row;
  input.value=iso(ms);
  $('output').textContent=band(row.age)[1]+' · '+row.age+' 岁 · 第 '+((ms-birth)/day+1).toLocaleString()+' 天';
  if(scroll){
    const box=$('.grid');
    box.scrollLeft=(left+(ms-row.from)/day*step)*canvas.clientWidth/w-box.clientWidth/2;
    window.scrollBy(0,canvas.getBoundingClientRect().top+(row.age+.5)*canvas.clientHeight/years-innerHeight/2);
  }
}
function inspect(e){
  const rect=canvas.getBoundingClientRect();
  const row=rows[Math.floor((e.clientY-rect.top)*years/rect.height)];
  const index=Math.floor(((e.clientX-rect.left)*w/rect.width-left)/step);
  if(row&&index>=0&&index<row.length)show(row.from+index*day);
}
canvas.onpointermove=e=>{if(e.pointerType==='mouse')inspect(e)};
canvas.onclick=inspect;
input.onchange=()=>show(input.valueAsNumber,true);
$('button').onclick=()=>show(now,true);
show(Math.max(birth,Math.min(now,birth+(total-1)*day)));
setInterval(()=>{if(eastern()!==today)location.reload()},60000);
