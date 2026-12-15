import React,{useState} from 'react'
import {request} from './client'
import {Assessment} from './Assessment'
import {kinds,summary} from './journal.mjs'
import {ScrollView,Text,Pressable,View,TextInput} from 'react-native'
export function Button({label,onPress,disabled=false}) {
 return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
 style={{backgroundColor:disabled?'#ccd7d9':'#116451',padding:16,borderRadius:14,marginVertical:5}}>
 <Text style={{color:'white',fontSize:16,fontWeight:'700'}}>{label}</Text></Pressable>
}
export function Field(props){
 return <TextInput placeholderTextColor="#526561" autoCapitalize="none" style={{backgroundColor:'white',padding:14,borderRadius:12,marginVertical:6,color:'#112821'}} {...props}/>
}
export default function App(){
 const [name,N]=useState(''),[password,P]=useState(''),[user,U]=useState(null)
 const [rows,R]=useState([]),[kind,K]=useState(null),[busy,B]=useState(false)
 const [error,E]=useState('')
 async function task(fn){
   if(busy)return
   B(true);E('')
   try{await fn()}catch(e){E(e.message)}finally{B(false)}
 }
 function sign(register){
   task(async()=>{
     const account={name:name.trim(),password}
     if(register)await request('/register',account)
     const u=await request('/login',account)
     P('');U(u);R(await request('/results',null,u.token))
   })
 }
 if(kind)return <Assessment kind={kind} close={()=>K(null)} save={async value=>{
    await request('/results',{kind,value},user.token)
    K(null)
    task(async()=>R(await request('/results',null,user.token)))
 }}/>
 return <ScrollView keyboardShouldPersistTaps="handled" style={{backgroundColor:'#eff4ee'}} contentContainerStyle={{padding:22,paddingVertical:58,gap:10}}>
 <Text style={{letterSpacing:3,color:'#116451',fontWeight:'800'}}>ATHLETECH   /   FIELD LOG</Text>
 <Text style={{fontSize:34,fontWeight:'800',color:'#102f28'}}>Training journal</Text>
 {error?<Text style={{color:'#982414'}}>{error}</Text>:null}
 {!user?<View>
 <Text>Choose a username with 3–30 letters, digits or underscores and a password of at least 10 characters.</Text>
 <Field accessibilityLabel="Username" placeholder="Username" value={name} onChangeText={N}/>
 <Field accessibilityLabel="Password" placeholder="Password" value={password} secureTextEntry onChangeText={P}/>
 <Button disabled={busy} label="Sign in" onPress={()=>sign(false)}/>
 <Button disabled={busy} label="Create athlete profile" onPress={()=>sign(true)}/>
 </View>:<>
 <View style={{backgroundColor:'#112f2a',borderRadius:20,padding:20,gap:8}}>
 <Text style={{color:'#bef492',fontSize:19}}>{user.name}  /  {rows.length} recent tests</Text>
 <Text style={{color:'white'}}>{rows.length?'Select a test to compare another result.':'Your first result will appear here.'}</Text></View>
 {Object.entries(kinds).map(([id,[title,unit]])=>{
 const info=summary(rows,id)
 return <View key={id} style={{backgroundColor:'white',padding:14,borderRadius:18,gap:6}}>
 <Text style={{fontSize:19,fontWeight:'700'}}>{title}</Text>
 <Text>{info}</Text>
 <Button disabled={busy} label={'Start '+title} onPress={()=>K(id)}/></View>})}
 <Text style={{fontSize:21,fontWeight:'700'}}>Recent results</Text>
 {rows.slice(0,12).map(r=><Text key={r.id}>{new Date(r.recorded*1000).toLocaleDateString()}   {kinds[r.kind][0]}   {r.value} {kinds[r.kind][1]}</Text>)}
 <Button disabled={busy} label="Refresh" onPress={()=>task(async()=>R(await request('/results',null,user.token)))}/>
 <Button disabled={busy} label="Sign out" onPress={()=>task(async()=>{try{await request('/logout',{},user.token)}finally{U(null);R([])}})}/>
 </>}
 </ScrollView>
}