export function samples(now=Date.now()){
 const scores={jump:[36,34,35,32,32,30],situps:[14,12],pushups:[12,11],shuttle:[8.3,9],run:[2120,2000]}
 return Object.entries(scores).flatMap(([kind,values])=>values.map((value,i)=>({
   id:kind+i,kind,value,sample:true,recorded:Math.floor(now/1000)-(i+1)*86400
 }))).sort((a,b)=>b.recorded-a.recorded)
}
export function addScore(rows,kind,value){
 return [{kind,value,id:'attempt'+rows.length,recorded:Math.floor(Date.now()/1000)},...rows]
}