import React from 'react'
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
 return <ScrollView keyboardShouldPersistTaps="handled" style={{backgroundColor:'#eff4ee'}} contentContainerStyle={{padding:22,paddingVertical:58,gap:10}}>
 <Text style={{letterSpacing:3,color:'#116451',fontWeight:'800'}}>ATHLETECH   /   FIELD LOG</Text>
 <Text style={{fontSize:34,fontWeight:'800',color:'#102f28'}}>Training journal</Text>
 <Text>Sign in to start your first assessment.</Text>
 </ScrollView>
}