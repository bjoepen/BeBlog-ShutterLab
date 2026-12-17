<script lang="ts">
  import { analyze, cameraSpeeds } from './measurement';
  import { invoke, isTauri } from '@tauri-apps/api/core';
  import { onMount } from 'svelte';
  import { parseMeasurement } from './serial';
  import MeasurementComparison from './MeasurementComparison.svelte';
  import CameraExport from './CameraExport.svelte';
  import { appendMeasurement, emptyStore, latestBySpeed } from './profiles';
  import type { ProfileStore } from './profiles';
  let store = $state<ProfileStore>(emptyStore());
  let cameraId = $state('');
  let camera = $derived(store.cameras.find(c=>c.id===cameraId));
  let cameraName = $state('');
  let serialNumber = $state('');
  let cameraNotes = $state('');
  let measurementNotes = $state('');
  let profileError = $state('');
  let profileStatus = $state('');
  let profileReady = $state(false);
  let saving = $state(false);
  let saved = $state(false);
  let measuredAt = $state('');
  let showHistory = $state(false);
  async function loadProfiles(){
    if(!isTauri()) {profileError='Kameraprofile benötigen die Desktopanwendung.';return;}
    try {store=await invoke<ProfileStore>('load_profiles');cameraId=store.cameras[0]?.id??'';profileReady=true;}
    catch(e){profileError=String(e);}
  }
  async function persist(next:ProfileStore){
    await invoke('save_profiles',{store:next});
    store=next;
  }
  async function addCamera(){
    if(!profileReady||saving||!cameraName.trim())return;
    saving=true;profileError='';profileStatus='';
    const id=crypto.randomUUID();
    try {
      await persist({...store,cameras:[...store.cameras,{id,name:cameraName.trim(),serialNumber:serialNumber.trim(),notes:cameraNotes.trim(),measurements:[]}]});
      cameraId=id;cameraName='';serialNumber='';cameraNotes='';cancel();profileStatus='Kamera angelegt.';
    }catch(e){profileError=String(e);}finally{saving=false;}
  }
  async function saveMeasurement(){
    if(!profileReady||saving||saved||mode!=='hardware'||!result||!camera||!measuredAt)return;
    saving=true;profileError='';profileStatus='';
    try{
      await persist(appendMeasurement(store,camera.id,{id:crypto.randomUUID(),date:measuredAt,nominalDenominator:selectedNominal!,samplesUs:[...samples],notes:measurementNotes.trim()}));
      saved=true;profileStatus='Messreihe gespeichert.';
    }catch(e){profileError=String(e);}finally{saving=false;}
  }
  let mode = $state<'simulation'|'hardware'>('simulation');
  let ports = $state<string[]>([]);
  let port = $state('');
  let connected = $state(false);
  let busy = $state(false);
  let error = $state('');
  let polling = false;
  let generation = 0;
  let disposed = false;
  async function refresh(){
    if(!isTauri()) { error='Serielle Kommunikation benötigt die Desktopanwendung.'; return; }
    busy=true; error='';
    try { ports=await invoke<string[]>('list_ports'); if(!ports.includes(port)) port=ports[0]??''; }
    catch(e){error=String(e);} finally{busy=false;}
  }
  async function connect(){
    busy=true; error='';
    try { await invoke('open_port',{name:port}); connected=true; samples=[]; }
    catch(e){error=String(e);} finally{busy=false;}
  }
  async function disconnect(){
    busy=true; active=false; generation++; error='';
    try { await invoke('close_port'); }
    catch(e){error=String(e);} finally{connected=false;busy=false;samples=[];}
  }
  async function poll(){
    if(disposed || polling || !connected || !active || busy) return;
    polling=true; const token=generation;
    try {
      const lines=await invoke<string[]>('read_port');
      if(disposed || token!==generation || !active) return;
      for(const line of lines){
        const value=parseMeasurement(line);
        if(value!==null && samples.length<3) samples=[...samples,value];
        if(samples.length===3){active=false;measuredAt=new Date().toISOString();break;}
      }
    } catch(e){ if(token===generation && !disposed){error=String(e);active=false;connected=false;samples=[];try{await invoke('close_port');}catch{ /* already closed */ }} }
    finally{polling=false;}
  }
  onMount(()=>{void loadProfiles();const timer=setInterval(()=>{void poll();},75);return()=>{disposed=true;clearInterval(timer);if(connected)void invoke('close_port').catch(()=>{});};});
  async function changeMode(){
    generation++; active=false;samples=[];error='';
    if(connected) await disconnect();
    if(mode==='hardware') await refresh();
  }
  let nominal = $state(125);
  let custom = $state(false);
  let customDenominator = $state<number | undefined>(300);
  let selectedNominal = $derived(custom ? customDenominator : nominal);
  let validNominal = $derived(selectedNominal !== undefined && Number.isFinite(selectedNominal) && selectedNominal >= 1 && selectedNominal <= 1000000);
  let samples = $state<number[]>([]);
  let active = $state(false);
  let result = $derived(samples.length === 3 && validNominal ? analyze(selectedNominal!,samples) : null);
  const reference: Record<number,number> = {60:20936,125:11944,250:7560};
  const fmt = (n:number,d=3) => n.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
  const ev = (n:number) => (n>0?'+':'')+fmt(n,2)+' EV';
  const speed = (n:number) => n===1?'1 s':'1/'+fmt(n,Number.isInteger(n)?0:1)+' s';
  async function start(){
    if(busy || !validNominal || (mode==='hardware' && !connected)) return;
    generation++; samples=[];error='';saved=false;measuredAt='';measurementNotes='';profileStatus='';
    if(mode==='hardware'){
      busy=true;
      try{await invoke('clear_port');}catch(e){error=String(e);return;}finally{busy=false;}
    }
    active=true;
  }
  function cancel(){generation++;active=false;samples=[];saved=false;measuredAt='';measurementNotes='';profileStatus='';}
  function simulate(){
    if(!active || samples.length>=3) return;
    const n=selectedNominal!;
    const center=reference[n]??Math.round(1e6/n);
    samples=[...samples,Math.max(1,Math.round(center*[0.99,1,1.01][samples.length]))];
    if(samples.length===3) active=false;
  }
</script>
<main>
  <header><div><h1>BeBlog ShutterLab</h1><p>Verschlusszeiten messen und verstehen.</p></div><span class="mode">{mode==='simulation'?'Simulation · kein Pico verbunden':connected?'Pico verbunden':'Pico nicht verbunden'}</span></header>
  <div class="setup-grid">
  <section>
    <label for="mode">Betriebsmodus</label>
    <select id="mode" bind:value={mode} disabled={active||busy||saving} onchange={changeMode}><option value="simulation">Simulation</option><option value="hardware">Pico / USB</option></select>
    {#if mode==='hardware'}
      <label for="port" style="margin-top:12px">Serielle Schnittstelle</label>
      <select id="port" bind:value={port} disabled={connected||busy}>{#each ports as name}<option value={name}>{name}</option>{/each}</select>
      <div class="actions" style="margin-top:12px">
        <button class="secondary" onclick={refresh} disabled={connected||busy}>Aktualisieren</button>
        {#if connected}<button onclick={disconnect} disabled={busy||saving}>Trennen</button>{:else}<button onclick={connect} disabled={!port||busy}>Verbinden</button>{/if}
      </div>
    {/if}
    {#if error}<p role="alert">{error}</p>{/if}
  </section>
  <section>
    <h2>Kameraprofil</h2>
    <label for="camera">Kamera</label>
    <select id="camera" bind:value={cameraId} disabled={active||busy||saving} onchange={cancel}><option value="">Ohne Kameraprofil</option>{#each store.cameras as c}<option value={c.id}>{c.name}{c.serialNumber?' · '+c.serialNumber:''}</option>{/each}</select>
    <details><summary>Neue Kamera anlegen</summary>
      <label for="camera-name">Bezeichnung</label><input id="camera-name" type="text" bind:value={cameraName} disabled={active||busy||saving} placeholder="z. B. Seagull 4A"/>
      <label for="camera-serial">Seriennummer (optional)</label><input id="camera-serial" type="text" bind:value={serialNumber} disabled={active||busy||saving}/>
      <label for="camera-notes">Bemerkungen (optional)</label><input id="camera-notes" type="text" bind:value={cameraNotes} disabled={active||busy||saving}/>
      <button onclick={addCamera} disabled={!profileReady||!cameraName.trim()||active||busy||saving}>Kamera anlegen</button>
    </details>
    {#if profileError}<p role="alert">{profileError}</p>{/if}
    {#if profileStatus}<p role="status">{profileStatus}</p>{/if}
  </section>
  </div>
  <div class="measurement-grid">
  <section>
    <label for="nominal">Nominelle Verschlusszeit</label>
    <select id="nominal" bind:value={nominal} disabled={active||busy||custom||saving} onchange={()=>{samples=[];active=false;}}>
      {#each cameraSpeeds as n}<option value={n}>{speed(n)}</option>{/each}
    </select>
    <label class="custom-toggle"><input type="checkbox" bind:checked={custom} disabled={active||busy||saving} onchange={cancel}/> Individuelle Verschlusszeit</label>
    {#if custom}
      <label for="custom-denominator">Nenner der Verschlusszeit (1/x s)</label>
      <input id="custom-denominator" type="number" min="1" max="1000000" step="any" bind:value={customDenominator} disabled={active||busy||saving} oninput={cancel}/>
      {#if !validNominal}<p role="alert">Bitte einen Nenner zwischen 1 und 1.000.000 eingeben.</p>{/if}
    {/if}
    <div class="section-title"><h2>Messreihe</h2><span>{samples.length} / 3</span></div>
    <div class="samples">{#each [0,1,2] as i}<div><small>Messung {i+1}</small><strong>{samples[i] ? fmt(samples[i]/1000)+' ms' : '–'}</strong></div>{/each}</div>
    {#if active}<p role="status">{mode==='simulation'?'Bereit für simulierte Auslösung.':'Warte auf Verschlussauslösung …'}</p><div class="actions">{#if mode==='simulation'}<button onclick={simulate}>Auslösung simulieren</button>{/if}<button class="secondary" onclick={cancel}>Abbrechen</button></div>
    {:else}<button onclick={start} disabled={busy||saving||!validNominal||(mode==='hardware'&&!connected)}>{result?'Messreihe wiederholen':'Messreihe starten'}</button>{/if}
  </section>
  {#if result}
    <section class="result-panel"><h2>Auswertung</h2>
      <dl><div><dt>Mittelwert</dt><dd>{fmt(result.meanUs/1000)} ms</dd></div><div><dt>Effektive Verschlusszeit</dt><dd>{speed(Math.round(result.effective))}</dd></div><div><dt>Standardabweichung</dt><dd>{fmt(result.sdUs/1000)} ms</dd></div><div><dt>Belichtungsabweichung</dt><dd>{ev(result.ev)}</dd></div><div><dt>Minimum</dt><dd>{fmt(result.minUs/1000)} ms</dd></div><div><dt>Maximum</dt><dd>{fmt(result.maxUs/1000)} ms</dd></div></dl>
      <p>Streuung (Min–Max): {fmt(result.spreadEv,2)} EV</p>
      <aside><h2>Fotografische Empfehlung</h2><dl class="recommendation"><div><dt>Kamera</dt><dd>{speed(selectedNominal!)}</dd></div><div><dt>Belichtungsmesser</dt><dd>{speed(result.recommended)}</dd></div></dl><p>Restabweichung: {ev(result.residualEv)}</p><small>Empfehlung auf Basis angenommener Drittelstufen. Messaufbau nicht kalibriert.</small></aside>
      {#if mode==='hardware'}
        <label for="measurement-notes" style="margin-top:16px">Bemerkung zur Messreihe (optional)</label>
        <input id="measurement-notes" type="text" bind:value={measurementNotes} disabled={saved||saving}/>
        <button onclick={saveMeasurement} disabled={!profileReady||!camera||saved||saving}>{saved?'Messreihe gespeichert':'Messreihe speichern'}</button>
        {#if !camera}<small> Zum Speichern zuerst ein Kameraprofil auswählen.</small>{/if}
      {/if}
    </section>
  {:else}
    <section class="empty-result"><h2>Auswertung</h2><p>Nach drei Messungen erscheinen hier die statistische Auswertung und die fotografische Empfehlung.</p></section>
  {/if}
  </div>
  {#if camera}
    <section>
      <div class="section-title"><h2>Messhistorie · {camera.name}</h2><button class="secondary" onclick={()=>showHistory=!showHistory}>{showHistory?'Nur letzte Werte':'Alle Messreihen'}</button></div>
      {#if !camera.measurements.length}<p>Noch keine gespeicherten Messreihen.</p>{:else}
        <div class="history"><table><thead><tr><th>Datum</th><th>Kamera</th><th>Effektiv</th><th>EV</th><th>Belichtungsmesser</th></tr></thead><tbody>
          {#each (showHistory?[...camera.measurements].sort((a,b)=>b.date.localeCompare(a.date)):latestBySpeed(camera)) as m (m.id)}
            {@const r=analyze(m.nominalDenominator,m.samplesUs)}
            <tr><td>{new Date(m.date).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'})}{#if m.notes}<small class="note">{m.notes}</small>{/if}</td><td>{speed(m.nominalDenominator)}</td><td>{speed(Math.round(r.effective))}</td><td>{ev(r.ev)}</td><td>{speed(r.recommended)}</td></tr>
          {/each}
        </tbody></table></div>
      {/if}
      {#key camera.id}<MeasurementComparison {camera}/><CameraExport {camera}/>{/key}
    </section>
  {/if}
  <footer>Entwicklungsstand 0.1 · Simulierte Messwerte werden nicht gespeichert.</footer>
</main>
<style>
  :global(*){box-sizing:border-box} :global(body){margin:0;background:#f3f4f6;color:#20242a;font:15px system-ui,sans-serif}
  main{max-width:1440px;margin:0 auto;padding:20px 24px} header,.section-title,.actions{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
  h1{font-size:26px;margin:0} h2{font-size:18px;margin:12px 0} p{margin:8px 0 16px;color:#535d69} .mode,small,dt,footer{font-size:13px;color:#586270}
  section{background:white;border:1px solid #dfe3e8;border-radius:12px;padding:16px;margin:12px 0;min-width:0} label{display:block;margin-bottom:8px}
  details{margin-top:12px} summary{cursor:pointer;margin-bottom:12px} details label{margin-top:10px} input[type=text]{font:inherit;padding:9px 12px;border:1px solid #aeb7c3;border-radius:7px;width:100%;margin-bottom:10px} .history{overflow-x:auto} table{width:100%;border-collapse:collapse;font-size:13px} th,td{text-align:left;padding:9px 6px;border-bottom:1px solid #e5e9ef} .note{display:block}
  .custom-toggle{margin:12px 0;display:flex;align-items:center;gap:8px} input[type=number]{font:inherit;padding:10px 14px;border:1px solid #aeb7c3;border-radius:7px;width:100%;margin-bottom:8px}
  select,button{font:inherit;padding:10px 14px;border-radius:7px} select{width:100%;border:1px solid #aeb7c3;background:white;color:#20242a} button{background:#275c93;color:white;border:0;cursor:pointer} button:disabled{opacity:.5;cursor:default} button.secondary{background:#e5e9ef;color:#20242a}
  .samples,dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0 20px} .samples>div,dl>div{background:#f1f3f6;padding:12px;border-radius:7px} strong,dd{display:block;font-size:19px;margin:6px 0 0;font-variant-numeric:tabular-nums} dl{grid-template-columns:repeat(2,minmax(0,1fr))}
  .setup-grid,.measurement-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start}
  .setup-grid>section,.measurement-grid>section{margin:0}
  .setup-grid{margin:12px 0 14px}
  .measurement-grid{margin-bottom:14px}
  .setup-grid h2,.result-panel>h2,.empty-result>h2{margin-top:0}
  .setup-grid p:last-child{margin-bottom:0}
  .result-panel dl{margin:8px 0 12px}
  .result-panel dl>div{padding:9px 12px}
  .result-panel p{margin:6px 0 10px}
  .recommendation>div:last-child{background:#e8f1eb}
  .recommendation>div:last-child dd{color:#17643b;font-weight:650;font-size:24px}
  .empty-result{min-height:180px}
  .samples strong{font-size:clamp(14px,1.5vw,19px)}
  @media(max-width:850px){.setup-grid,.measurement-grid{grid-template-columns:minmax(0,1fr)}}
  aside{border-top:1px solid #dfe3e8;padding-top:8px} footer{text-align:center} @media(max-width:480px){main{padding:12px} .samples{grid-template-columns:1fr}}
</style>
