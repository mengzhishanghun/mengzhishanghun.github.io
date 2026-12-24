// PNG 压缩放在 Worker 里，避免大图处理时页面卡住。colors 为 0 表示无损。
import UPNG from 'upng-js';
self.onmessage=({data:{id,buffer,width,height,colors}})=>{
  try{const png=UPNG.encode([buffer],width,height,colors);self.postMessage({id,png},[png]);}
  catch(error){self.postMessage({id,error:String(error?.message||error)});}
};
