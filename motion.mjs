// Rows contain requested time in seconds, then MoveNet y, x, confidence triples.
export function point(row,i){
 const [y,x,c]=row.slice(1+i*3,4+i*3)
 return c>=0.35 && Number.isFinite(x+y)?{x,y,c}:null
}
export function center(row,i){
 const a=point(row,i), b=point(row,i+1)
 return a&&b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2}:null
}
export function jump(rows){
 const feet=rows.map(r=>center(r,15)?.y)
 const baseline=feet.slice(0,15).filter(Number.isFinite).sort((a,b)=>a-b)
 if(baseline.length<12 || baseline.at(-1)-baseline[0]>.035) return null
 const floor=baseline[Math.floor(baseline.length/2)]
 let start=null,peak=0
 for(let i=15;i<feet.length;i++){
   if(feet[i]==null){start=null;peak=0;continue}
   const rise=floor-feet[i]
   if(start===null && rise>.018) start=rows[i][0]
   if(start===null) continue
   peak=Math.max(peak,rise)
   if(rise<=.018){
     const duration=rows[i][0]-start
     if(peak>.05 && duration>=.18 && duration<=1) return +(9.80665*duration**2/8*100).toFixed(1)
     start=null;peak=0
   }
 }
 return null
}