<script lang="ts">
  import { analyze, cameraSpeeds } from './measurement';
  import { invoke, isTauri } from '@tauri-apps/api/core';
  import { onMount } from 'svelte';
  import { parseMeasurement } from './serial';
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
        if(samples.length===3){active=false;break;}
      }
    } catch(e){ if(token===generation && !disposed){error=String(e);active=false;connected=false;samples=[];try{await invoke('close_port');}catch{ /* already closed */ }} }
    finally{polling=false;}
  }
  onMount(()=>{const timer=setInterval(()=>{void poll();},75);return()=>{disposed=true;clearInterval(timer);if(connected)void invoke('close_port').catch(()=>{});};});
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
    generation++; samples=[];error='';
    if(mode==='hardware'){
      busy=true;
      try{await invoke('clear_port');}catch(e){error=String(e);return;}finally{busy=false;}
    }
    active=true;
  }
  function cancel(){generation++;active=false;samples=[];}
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
  <section>
    <label for="mode">Betriebsmodus</label>
    <select id="mode" bind:value={mode} disabled={active||busy} onchange={changeMode}><option value="simulation">Simulation</option><option value="hardware">Pico / USB</option></select>
    {#if mode==='hardware'}
      <label for="port" style="margin-top:12px">Serielle Schnittstelle</label>
      <select id="port" bind:value={port} disabled={connected||busy}>{#each ports as name}<option value={name}>{name}</option>{/each}</select>
      <div class="actions" style="margin-top:12px">
        <button class="secondary" onclick={refresh} disabled={connected||busy}>Aktualisieren</button>
        {#if connected}<button onclick={disconnect} disabled={busy}>Trennen</button>{:else}<button onclick={connect} disabled={!port||busy}>Verbinden</button>{/if}
      </div>
    {/if}
    {#if error}<p role="alert">{error}</p>{/if}
  </section>
  <section>
    <label for="nominal">Nominelle Verschlusszeit</label>
    <select id="nominal" bind:value={nominal} disabled={active||busy||custom} onchange={()=>{samples=[];active=false;}}>
      {#each cameraSpeeds as n}<option value={n}>{speed(n)}</option>{/each}
    </select>
    <label class="custom-toggle"><input type="checkbox" bind:checked={custom} disabled={active||busy} onchange={cancel}/> Individuelle Verschlusszeit</label>
    {#if custom}
      <label for="custom-denominator">Nenner der Verschlusszeit (1/x s)</label>
      <input id="custom-denominator" type="number" min="1" max="1000000" step="any" bind:value={customDenominator} disabled={active||busy} oninput={cancel}/>
      {#if !validNominal}<p role="alert">Bitte einen Nenner zwischen 1 und 1.000.000 eingeben.</p>{/if}
    {/if}
    <div class="section-title"><h2>Messreihe</h2><span>{samples.length} / 3</span></div>
    <div class="samples">{#each [0,1,2] as i}<div><small>Messung {i+1}</small><strong>{samples[i] ? fmt(samples[i]/1000)+' ms' : '–'}</strong></div>{/each}</div>
    {#if active}<p role="status">{mode==='simulation'?'Bereit für simulierte Auslösung.':'Warte auf Verschlussauslösung …'}</p><div class="actions">{#if mode==='simulation'}<button onclick={simulate}>Auslösung simulieren</button>{/if}<button class="secondary" onclick={cancel}>Abbrechen</button></div>
    {:else}<button onclick={start} disabled={busy||!validNominal||(mode==='hardware'&&!connected)}>{result?'Messreihe wiederholen':'Messreihe starten'}</button>{/if}
  </section>
  {#if result}
    <section><h2>Auswertung</h2>
      <dl><div><dt>Mittelwert</dt><dd>{fmt(result.meanUs/1000)} ms</dd></div><div><dt>Effektive Verschlusszeit</dt><dd>{speed(Math.round(result.effective))}</dd></div><div><dt>Standardabweichung</dt><dd>{fmt(result.sdUs/1000)} ms</dd></div><div><dt>Belichtungsabweichung</dt><dd>{ev(result.ev)}</dd></div><div><dt>Minimum</dt><dd>{fmt(result.minUs/1000)} ms</dd></div><div><dt>Maximum</dt><dd>{fmt(result.maxUs/1000)} ms</dd></div></dl>
      <p>Streuung (Min–Max): {fmt(result.spreadEv,2)} EV</p>
      <aside><h2>Fotografische Empfehlung</h2><dl><div><dt>Kamera</dt><dd>{speed(selectedNominal!)}</dd></div><div><dt>Belichtungsmesser</dt><dd>{speed(result.recommended)}</dd></div></dl><p>Restabweichung: {ev(result.residualEv)}</p><small>Empfehlung auf Basis angenommener Drittelstufen. Messaufbau nicht kalibriert.</small></aside>
    </section>
  {/if}
  <footer>Entwicklungsstand 0.1 · Simulierte Messwerte werden nicht gespeichert.</footer>
</main>
<style>
  :global(*){box-sizing:border-box} :global(body){margin:0;background:#f3f4f6;color:#20242a;font:15px system-ui,sans-serif}
  main{max-width:780px;margin:0 auto;padding:24px} header,.section-title,.actions{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
  h1{font-size:26px;margin:0} h2{font-size:18px;margin:12px 0} p{margin:8px 0 16px;color:#535d69} .mode,small,dt,footer{font-size:13px;color:#586270}
  section{background:white;border:1px solid #dfe3e8;border-radius:12px;padding:20px;margin:18px 0} label{display:block;margin-bottom:8px}
  .custom-toggle{margin:12px 0;display:flex;align-items:center;gap:8px} input[type=number]{font:inherit;padding:10px 14px;border:1px solid #aeb7c3;border-radius:7px;width:100%;margin-bottom:8px}
  select,button{font:inherit;padding:10px 14px;border-radius:7px} select{width:100%;border:1px solid #aeb7c3;background:white;color:#20242a} button{background:#275c93;color:white;border:0;cursor:pointer} button:disabled{opacity:.5;cursor:default} button.secondary{background:#e5e9ef;color:#20242a}
  .samples,dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0 20px} .samples>div,dl>div{background:#f1f3f6;padding:12px;border-radius:7px} strong,dd{display:block;font-size:19px;margin:6px 0 0;font-variant-numeric:tabular-nums} dl{grid-template-columns:repeat(2,minmax(0,1fr))}
  aside{border-top:1px solid #dfe3e8;padding-top:8px} footer{text-align:center} @media(max-width:480px){main{padding:12px} .samples{grid-template-columns:1fr}}
</style>
