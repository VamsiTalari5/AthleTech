import React,{useEffect,useRef,useState} from 'react'
import {Text,ScrollView,Pressable} from 'react-native'
import {CameraView,useCameraPermissions} from 'expo-camera'
import {requireOptionalNativeModule} from 'expo'
import * as Location from 'expo-location'
import {kinds} from './journal.mjs'
import {jump} from './motion.mjs'
import {reps} from './reps.mjs'
import {shuttle} from './shuttle.mjs'
import {track} from './run.mjs'

const pose=requireOptionalNativeModule('AthletechPose')
function Action({label,run}){
 return <Pressable accessibilityRole="button" style={{padding:16,borderRadius:14,backgroundColor:'#125d4e'}} onPress={run}>
 <Text style={{color:'white',fontWeight:'700'}}>{label}</Text></Pressable>
}
export function Assessment({kind,close,save}){
 const [title,unit,help]=kinds[kind],gps=kind==='run'
 const [permission,ask]=useCameraPermissions()
 const camera=useRef(null),watch=useRef(null),timer=useRef(null),live=useRef(true)
 const [phase,set]=useState('ready'),[error,fail]=useState(''),[value,show]=useState(null)
 const [ready,loaded]=useState(false),[progress,report]=useState('')
 function stop(){
   clearInterval(timer.current)
   watch.current?.remove()
   watch.current=null
 }
 useEffect(()=>{live.current=true;return ()=>{live.current=false;stop()}},[])
 function finish(score){
   stop()
   if(!live.current)return
   if(!score){fail('No complete measurement. Review the setup and retry.');set('ready');return}
   show(score);set('review')
 }
 async function start(){
   fail('');set('starting')
   try{
     if(gps){
       if(!(await Location.requestForegroundPermissionsAsync()).granted)throw Error('Enable location in Settings.')
       let route={meters:0}
       const sub=await Location.watchPositionAsync({accuracy:Location.Accuracy.High,distanceInterval:4,timeInterval:2000},fix=>{
         route=track(route,fix)
       })
       if(!live.current){sub.remove();return}
       watch.current=sub
       const end=Date.now()+720000
       set('running')
       timer.current=setInterval(()=>{
         const left=Math.ceil((end-Date.now())/1000)
         report(Math.round(route.meters)+' m   /   '+Math.max(0,left)+' s left')
         if(left<=0)finish(Math.round(route.meters))
       },1000)
       return
     }
     if(!pose)throw Error('Install the AthleTech Android development build to enable MoveNet.')
     set('recording')
     const clip=await camera.current.recordAsync({maxDuration:kind==='jump'?8:30})
     if(!live.current)return
     if(!clip?.uri)throw Error('Camera returned no video.')
     set('analyzing')
     const frames=await pose.analyze(clip.uri,kind==='jump')
     finish(kind==='jump'?jump(frames):kind==='shuttle'?shuttle(frames):reps(frames,kind))
   }catch(e){stop();fail(e.message);set('ready')}
 }
 return <ScrollView style={{backgroundColor:'#eff4ee'}} contentContainerStyle={{padding:22,paddingVertical:56,gap:14}}>
 <Text style={{fontSize:30,fontWeight:'800'}}>{title}</Text>
 <Text>{help}</Text>
 {!gps&&permission?.granted&&<CameraView style={{width:'100%',aspectRatio:3/4}} ref={camera} mute mode="video" facing="back" videoQuality="480p" onCameraReady={()=>loaded(true)} onMountError={e=>fail(e.message)}/>}
 {error?<Text style={{color:'#962916'}}>{error}</Text>:null}
 {phase==='ready'&&(!gps&&!permission?.granted?
 <Action label={permission?.canAskAgain===false?'Camera blocked • enable in Android settings':'Allow camera'} run={ask}/>:
 gps||ready?<Action label={gps?'Start timer':'Record silent video'} run={start}/>:<Text>Preparing camera…</Text>)}
 {phase==='recording'&&<Action label="Stop and analyze" run={()=>camera.current?.stopRecording()}/>}
 {phase==='running'&&<Text style={{fontSize:24}}>{progress||'Waiting for GPS…'}</Text>}
 {['starting','analyzing','saving'].includes(phase)&&<Text>{phase}…</Text>}
 {phase==='review'&&<>
 <Text style={{fontSize:32,fontWeight:'800'}}>Estimate   {value} {unit}</Text>
 <Text>Save the score only if the recording or GPS track was reliable.</Text>
 <Action label="Save score" run={async()=>{set('saving');try{await save(value)}catch(e){fail(e.message);set('review')}}}/>
 <Action label="Discard and retry" run={()=>set('ready')}/>
 </>}
 {phase!=='saving'&&<Action label="Back to journal" run={close}/>}
 </ScrollView>
}