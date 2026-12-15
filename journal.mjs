export const kinds={
 jump:['Vertical jump','cm','Stand still for one second. Jump once and land in the same spot. Keep both feet visible.'],
 situps:['Sit-ups','reps','Use a side view. Start reclined, sit up and return. Show shoulders, hips and knees.'],
 pushups:['Push-ups','reps','Record from the side. Start with straight arms and show elbows and wrists.'],
 shuttle:['Shuttle run','s','Use landscape footage within the portrait preview only if both markers fit. Stand at A for one second, cross at least 36% of the square model view horizontally, then return to A.'],
 run:['12-minute run','m','Keep the app open outdoors for the full 12 minutes. Only distance is saved.']
}
export function summary(rows,id){
 const values=rows.filter(r=>r.kind===id).map(r=>r.value)
 if(!values.length)return 'No results yet'
 const best=(id==='shuttle'?Math.min:Math.max)(...values)
 const unit=kinds[id][1]
 const change=values.length>1?'   /   Change '+(values[0]-values[1]).toFixed(1)+' '+unit:''
 return 'Latest '+values[0]+' '+unit+'   /   Best '+best+' '+unit+change
}