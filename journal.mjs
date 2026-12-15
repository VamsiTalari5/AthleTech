export const kinds={
 jump:['Vertical jump','cm','Stand still for one second. Jump once and land in the same spot. Keep both feet visible.'],
 situps:['Sit-ups','reps','Use a side view. Start reclined, sit up and return. Show shoulders, hips and knees.'],
 pushups:['Push-ups','reps','Record from the side. Start with straight arms and show elbows and wrists.'],
 shuttle:['Shuttle run','s','Keep both markers in a fixed portrait frame. Stand at A for one second, cross at least 36% of the square model view horizontally, then return to A.'],
 run:['12-minute run','m','Keep the app open outdoors for the full 12 minutes. Only distance is saved.']
}
export function summary(rows,id){
 const values=rows.filter(r=>r.kind===id).map(r=>r.value)
 if(!values.length)return 'No results yet'
 const best=(id==='shuttle'?Math.min:Math.max)(...values)
 const unit=kinds[id][1]
 const change=values.length>1?'   /   Change '+(values[0]-values[1]).toFixed(1)+' '+unit:''
 return 'Latest '+values[0]+' '+unit+'   /   Best '+best+' '+unit+change+'\n'+coach(values,id)
}

// Local nearest-neighbour regression on relative changes, newest first.
export function coach(values,id){
 if(values.length<6)return 'Log '+(6-values.length)+' more comparable tests for a trend estimate.'
 const changes=values.slice(1).map((before,i)=>values[i]/before-1)
 const samples=changes.slice(2).map((x,i)=>({distance:Math.abs(x-changes[0]),next:changes[i+1]}))
 const neighbors=samples.sort((a,b)=>a.distance-b.distance).slice(0,3)
 const estimate=neighbors.reduce((sum,r)=>sum+r.next,0)/neighbors.length
 const gain=id==='shuttle'?-estimate:estimate
 if(!Number.isFinite(gain)||Math.abs(gain)>.35)return 'Large variation. Check the setup before comparing tests.'
 const advice=gain<-.03?'Review technique and repeat under the same conditions.':
 gain>.03?'Repeat the same setup to check whether the gain holds.':'Aim for consistent form across trials.'
 return 'Estimated next trend: '+(gain<-.03?'lower performance':gain>.03?'improving':'steady')+'. '+advice
}