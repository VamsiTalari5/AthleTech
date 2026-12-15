export function distance(a,b){
 const rad=Math.PI/180
 const dy=(a.latitude-b.latitude)*rad,dx=(a.longitude-b.longitude)*rad
 const h=Math.sin(dy/2)**2+Math.cos(a.latitude*rad)*Math.cos(b.latitude*rad)*Math.sin(dx/2)**2
 return 12742000*Math.asin(Math.sqrt(Math.min(1,h)))
}
export function track(state,fix){
 const p=fix.coords
 if(p.accuracy==null||p.accuracy>20)return state
 if(!state.last)return {...state,last:fix}
 const dt=(fix.timestamp-state.last.timestamp)/1000
 const meters=distance(state.last.coords,p)
 if(dt<=0||meters<4)return state
 if(dt>30||meters/dt>12)return {...state,last:fix}
 return {last:fix,meters:state.meters+meters}
}