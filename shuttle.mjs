import {center} from './motion.mjs'
// Calibrate from the initial standing hold. A out to B and back to A.
export function shuttle(rows){
 const xs=rows.map(r=>center(r,11)?.x)
 const hold=xs.slice(0,6)
 if(hold.length<6||hold.some(x=>x==null)||Math.max(...hold)-Math.min(...hold)>.04)return null
 const a=hold.reduce((x,y)=>x+y)/6
 let start=null,dir=0,turned=false,lost=0
 for(let i=6;i<xs.length;i++){
   if(xs[i]==null){if(++lost>=3)return null;continue}
   lost=0
   const d=xs[i]-a
   if(start===null&&Math.abs(d)>.04){start=rows[i][0];dir=Math.sign(d)}
   if(start===null)continue
   if(d*dir>.36)turned=true
   if(turned&&Math.abs(d)<=.04)return +(rows[i][0]-start).toFixed(2)
 }
 return null
}