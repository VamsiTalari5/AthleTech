const host=process.env.EXPO_PUBLIC_API_URL
export async function request(path,body,token){
 if(!host || !host.startsWith('https://')) throw Error('Set EXPO_PUBLIC_API_URL to your HTTPS backend and restart Expo.')
 const response=await fetch(host.replace(/\/$/,'')+path,{
 method:body?'POST':'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
 body:body?JSON.stringify(body):undefined})
 const data=await response.json()
 if(!response.ok) throw Error(typeof data.detail==='string'?data.detail:'Check your input and try again.')
 return data
}