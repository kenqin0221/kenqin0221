export const day = 86400000;
export const iso = ms => new Date(ms).toISOString().slice(0,10);
export const eastern = () => new Intl.DateTimeFormat('sv-SE', {
  timeZone:'America/New_York', year:'numeric', month:'2-digit', day:'2-digit'
}).format(new Date());
export const gold='#ffd479';
export const bands = [
  [0,'幼年','#72d6b4','#286052'],
  [18,'青年','#80baff','#284c72'],
  [40,'中年','#f1a27e','#774635'],
  [60,'老年','#c4aff6','#534674']
];
export const reflection='回头看，一整年的四季，只占这里的一行。';
export const band = age => bands.findLast(([start])=>start<=age);
export function calendar(start, years, today=eastern()){
  const birth=Date.parse(start), now=Date.parse(today);
  const boundaries=Array.from({length:years+1},(_,age)=>{
    const date=(Number(start.slice(0,4))+age)+start.slice(4);
    const ms=Date.parse(date);
    return iso(ms)===date ? ms : ms-day;
  });
  const total=(boundaries[years]-birth)/day;
  const passed=Math.max(0,Math.min(total,(now-birth)/day));
  const rows=boundaries.slice(0,-1).map((from,age)=>({
    age, from, length:(boundaries[age+1]-from)/day, color:band(age)[2], future:band(age)[3]
  }));
  return {birth,now,total,passed,rows,percent:(100*passed/total).toFixed(2)};
}
