export const day = 86400000;
export const iso = ms => new Date(ms).toISOString().slice(0,10);
export const eastern = () => new Intl.DateTimeFormat('sv-SE', {
  timeZone:'America/New_York', year:'numeric', month:'2-digit', day:'2-digit'
}).format(new Date());
export const bands = [[0,'幼年','#458875'],[18,'青年','#4478ae'],[40,'中年','#b57144'],[60,'老年','#886ea4']];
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
    age, from, length:(boundaries[age+1]-from)/day, color:band(age)[2]
  }));
  return {birth,now,total,passed,rows,percent:(100*passed/total).toFixed(2)};
}
