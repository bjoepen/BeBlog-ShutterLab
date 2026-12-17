<script lang="ts">
 import { invoke } from '@tauri-apps/api/core';
 import { csvExport, markdownExport, pdfExport, exportName } from './exports';
 import type { CameraProfile } from './profiles';
 let {camera}:{camera:CameraProfile}=$props();
 let busy=$state(false);
 let message=$state('');
 let error=$state(false);
 async function save(format:'pdf'|'csv'|'md'){
   if(busy||!camera.measurements.length)return;
   busy=true;message='';error=false;
   try{
     const bytes=format==='pdf'?pdfExport(camera):new TextEncoder().encode(format==='csv'?csvExport(camera):markdownExport(camera));
     const path=await invoke<string|null>('save_export',{name:exportName(camera,format),bytes:Array.from(bytes)});
     if(path)message='Gespeichert: '+path;
   }catch(e){error=true;message=String(e);}finally{busy=false;}
 }
</script>
<div class="exports">
 <h3>Export</h3>
 <div class="buttons">
   <button onclick={()=>save('pdf')} disabled={busy||!camera.measurements.length}>PDF-Korrekturkarte</button>
   <button onclick={()=>save('csv')} disabled={busy||!camera.measurements.length}>CSV</button>
   <button onclick={()=>save('md')} disabled={busy||!camera.measurements.length}>Markdown</button>
 </div>
 <small>PDF: 85 × 55 mm, letzte Messreihe je Zeit. CSV und Markdown: vollständige Historie.</small>
 {#if message}<p role={error?'alert':'status'}>{message}</p>{/if}
</div>
<style>
 .exports{border-top:1px solid #dfe3e8;margin-top:16px;padding-top:12px}
 h3{font-size:15px;margin:0 0 10px}
 .buttons{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}
 button{font:inherit;font-size:13px;border:0;border-radius:7px;background:#275c93;color:white;padding:9px 14px;cursor:pointer}
 button:disabled{opacity:.5;cursor:default}
 small,p{font-size:13px;color:#586270;overflow-wrap:anywhere}
</style>
