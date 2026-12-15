import {point} from './motion.mjs'
export function angle(row,kind){
 const ids=kind==='situps'?[5,11,13]:[5,7,9]
 const sides=[0,1].map(offset=>ids.map(i=>point(row,i+offset))).filter(s=>s.every(Boolean))
 const score=s=>Math.min(...s.map(p=>p.c))
 if(!sides.length)return null
 const [a,b,c]=sides.sort((a,b)=>score(b)-score(a))[0]
 if(Math.min(Math.hypot(a.x-b.x,a.y-b.y),Math.hypot(c.x-b.x,c.y-b.y))<.02)return null
 const diff=Math.abs(Math.atan2(a.y-b.y,a.x-b.x)-Math.atan2(c.y-b.y,c.x-b.x))*180/Math.PI
 return Math.min(diff,360-diff)
}
export function cycles(angles,sit){
 let phase=0,lost=0,count=0,seen=false
 for(const a of angles){
   if(a==null){if(++lost>=4)phase=0;continue}
   lost=0;seen=true
   if(a>=(sit?110:150)){
     if(phase===2)count++
     phase=1
   }else if(a<=(sit?65:100)&&phase===1)phase=2
 }
 return seen?count:null
}
export const reps=(rows,kind)=>cycles(rows.map(r=>angle(r,kind)),kind==='situps')