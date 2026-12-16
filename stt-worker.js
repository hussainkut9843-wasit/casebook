// Speech to text on the phone (Whisper, English). Audio never leaves the device.
const LIB="https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js";
let pipe=null;
async function load(){
  if(pipe)return pipe;
  const {pipeline}=await import(LIB);
  const files={};
  pipe=pipeline("automatic-speech-recognition","Xenova/whisper-base.en",{dtype:"q8",device:"wasm",progress_callback:p=>{
    if(p.status!=="progress")return;files[p.file]=p.loaded;
    postMessage({type:"progress",mb:Math.round(Object.values(files).reduce((a,b)=>a+b,0)/1048576)})}});
  try{return await pipe}catch(e){pipe=null;throw e}
}
onmessage=async e=>{
  const {id,audio}=e.data;
  try{
    const p=await load();
    let text="";
    if(audio){const r=await (await p)(audio,{chunk_length_s:30,stride_length_s:5});text=r.text}
    postMessage({type:"done",id,text});
  }catch(err){postMessage({type:"error",id,message:String(err&&err.message||err)})}
};
