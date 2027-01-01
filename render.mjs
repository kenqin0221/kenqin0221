import {writeFileSync} from 'node:fs';
import {calendar,day,bands,eastern} from './docs/calendar.mjs';
import {start,years,caption} from './docs/config.mjs';

const today=eastern();
const {rows,passed,total,percent,now}=calendar(start,years,today);
const height=135+years*10;
let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 824 ${height}" width="824" height="${height}" font-family="system-ui,sans-serif" fill="#203a40">
<title>人生周历 · 已度过 ${passed} / ${total} 天</title>
<rect width="100%" height="100%" rx="16" fill="#f8faf9"/>
<text x="27" y="36" font-size="21" font-weight="700">人生周历</text>
<text x="141" y="35" font-size="13">${caption} · ${years} 年</text>
<text x="796" y="36" font-size="22" font-weight="700" text-anchor="end">${percent}%</text>
<text x="28" y="61" font-size="13">${today}　·　已度过 ${passed.toLocaleString('en-US')} / ${total.toLocaleString('en-US')} 天</text>
`;
for(const {age,from,length,color} of rows){
  const y=84+age*10;
  if(age%5===0) svg+=`<text x="43" y="${y+8}" text-anchor="end" font-size="11">${age}</text>`;
  const paths=new Map();
  for(let i=0;i<length;i+=7){
    const end=from+Math.min(length,i+7)*day;
    const fill=end<=now?color:from+i*day<=now?'#e39a20':'#dde5e6';
    paths.set(fill,(paths.get(fill)||'')+`M${55+i*2} ${y}h${i===364?5:11}v8h-${i===364?5:11}Z`);
  }
  for(const [fill,d] of paths) svg+=`<path fill="${fill}" d="${d}"/>\n`;
}
[...bands,[0,'本周','#e39a20'],[0,'未来','#dde5e6']].forEach(([,name,color],i)=>{
  svg+=`<rect x="${55+i*124}" y="${height-31}" width="11" height="11" rx="2" fill="${color}"/><text x="${73+i*124}" y="${height-20}" font-size="13">${name}</text>`;
});
writeFileSync('weeks.svg',svg+'</svg>\n');
