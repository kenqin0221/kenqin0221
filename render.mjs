import {readFileSync,writeFileSync} from 'node:fs';
import {calendar,day,bands,eastern,gold,reflection} from './docs/calendar.mjs';
import {start,years} from './docs/config.mjs';

const today=eastern();
const {rows,passed,total,percent,now}=calendar(start,years,today);
const height=168+years*10+(bands.length-1)*14;
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="824" height="${height}" viewBox="0 0 824 ${height}" font-family="system-ui,sans-serif" fill="#e6edf3">
<title>人生周历 · 已度过 ${passed} / ${total} 天</title>
<rect width="100%" height="100%" rx="12" fill="#0d1117"/>
<text x="20" y="34" font-size="22" font-weight="600">人生周历</text>
<text x="134" y="33" font-size="12" letter-spacing="2" fill="#96a5b6">LIFE IN WEEKS</text>
<text x="20" y="67" font-size="17" font-family="'Songti SC',serif" letter-spacing="1">${reflection}</text>
<text x="804" y="37" font-size="29" fill="${gold}" font-weight="600" text-anchor="end">${percent}%</text>
<text x="804" y="66" font-size="14" fill="#adbac7" text-anchor="end">${today}　·　${passed.toLocaleString('en-US')} / ${total.toLocaleString('en-US')} 天</text>
<path d="M20 87H804" stroke="#30363d"/>
`;
for(const {age,from,length,color,future} of rows){
  const b=bands.findLastIndex(([start])=>start<=age);
  const [first,label]=bands[b], last=(bands[b+1]?.[0]??years)-1;
  const y=108+age*10+b*14;
  if(age===first){
    svg+=`<g fill="${color}"><text x="19" y="${y+15}" font-size="17" font-weight="600">${label}</text>
<text x="19" y="${y+35}" font-size="12">${first}–${last} 岁</text>
<rect x="81" y="${y}" width="2" height="${(last-first+1)*10-2}" opacity=".6"/></g>`;
  }
  if(age%5===0||age===first)svg+=`<text x="110" y="${y+8}" text-anchor="end" font-size="11" fill="#adbac7">${age}</text>`;
  const paths=new Map();
  for(let i=0;i<length;i+=7){
    const end=from+Math.min(length,i+7)*day;
    const fill=end<=now?color:from+i*day<=now?gold:future;
    const x=120+i/7*13, width=i===364?6:11;
    if(fill===gold)svg+=`<rect x="${x-1}" y="${y-1}" width="${width+2}" height="10" rx="2" fill="${gold}" stroke="#fff5ce"/>`;
    else paths.set(fill,(paths.get(fill)||'')+`M${x} ${y}h${width}v8h-${width}Z`);
  }
  for(const [fill,d] of paths)svg+=`<path fill="${fill}" d="${d}"/>\n`;
}
svg+=`<path d="M20 ${height-44}H804" stroke="#30363d"/>
<g font-size="14" fill="#adbac7"><text x="20" y="${height-16}">每行一岁　·　每格一周</text>
<text x="804" y="${height-16}" text-anchor="end">亮色为过去　　暗色为未来　　<tspan fill="${gold}">◆ 本周</tspan></text></g></svg>\n`;
writeFileSync('weeks.svg',svg);

// Change the profile image URL once per Eastern calendar day.
const readme=readFileSync('README.md','utf8');
const image=/(?:\.|https:\/\/raw\.githubusercontent\.com\/kenqin0221\/kenqin0221\/main)\/weeks\.svg(?:\?v=[\d-]+)?(?=\))/;
if(!image.test(readme))throw new Error('README is missing the life calendar image');
writeFileSync('README.md',readme.replace(image,`https://raw.githubusercontent.com/kenqin0221/kenqin0221/main/weeks.svg?v=${today}`));
