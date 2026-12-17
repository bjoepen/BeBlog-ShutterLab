<script lang="ts">
  import { analyze, cameraSpeeds } from './measurement';
  let nominal = $state(125);
  let samples = $state<number[]>([]);
  let active = $state(false);
  let result = $derived(samples.length === 3 ? analyze(nominal,samples) : null);
  const reference: Record<number,number> = {60:20936,125:11944,250:7560};
  const fmt = (n:number,d=3) => n.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
  const ev = (n:number) => (n>0?'+':'')+fmt(n,2)+' EV';
  const speed = (n:number) => n===1?'1 s':'1/'+fmt(n,Number.isInteger(n)?0:1)+' s';
  function start(){ samples=[]; active=true; }
  function simulate(){
    if(!active || samples.length>=3) return;
    const center=reference[nominal]??Math.round(1e6/nominal);
    samples=[...samples,Math.max(1,Math.round(center*[0.99,1,1.01][samples.length]))];
    if(samples.length===3) active=false;
  }
</script>
<main>
  <header><div><h1>BeBlog ShutterLab</h1><p>Verschlusszeiten messen und verstehen.</p></div><span class="mode">Simulation · kein Pico verbunden</span></header>
  <section>
    <label for="nominal">Nominelle Verschlusszeit</label>
    <select id="nominal" bind:value={nominal} disabled={active} onchange={()=>{samples=[];active=false;}}>
      {#each cameraSpeeds as n}<option value={n}>{speed(n)}</option>{/each}
    </select>
    <div class="section-title"><h2>Messreihe</h2><span>{samples.length} / 3</span></div>
    <div class="samples">{#each [0,1,2] as i}<div><small>Messung {i+1}</small><strong>{samples[i] ? fmt(samples[i]/1000)+' ms' : '–'}</strong></div>{/each}</div>
    {#if active}<p role="status">Bereit für simulierte Auslösung.</p><div class="actions"><button onclick={simulate}>Auslösung simulieren</button><button class="secondary" onclick={()=>{active=false;samples=[];}}>Abbrechen</button></div>
    {:else}<button onclick={start}>{result?'Messreihe wiederholen':'Messreihe starten'}</button>{/if}
  </section>
  {#if result}
    <section><h2>Auswertung</h2>
      <dl><div><dt>Mittelwert</dt><dd>{fmt(result.meanUs/1000)} ms</dd></div><div><dt>Effektive Verschlusszeit</dt><dd>{speed(Math.round(result.effective))}</dd></div><div><dt>Standardabweichung</dt><dd>{fmt(result.sdUs/1000)} ms</dd></div><div><dt>Belichtungsabweichung</dt><dd>{ev(result.ev)}</dd></div><div><dt>Minimum</dt><dd>{fmt(result.minUs/1000)} ms</dd></div><div><dt>Maximum</dt><dd>{fmt(result.maxUs/1000)} ms</dd></div></dl>
      <p>Streuung (Min–Max): {fmt(result.spreadEv,2)} EV</p>
      <aside><h2>Fotografische Empfehlung</h2><dl><div><dt>Kamera</dt><dd>{speed(nominal)}</dd></div><div><dt>Belichtungsmesser</dt><dd>{speed(result.recommended)}</dd></div></dl><p>Restabweichung: {ev(result.residualEv)}</p><small>Empfehlung auf Basis angenommener Drittelstufen. Messaufbau nicht kalibriert.</small></aside>
    </section>
  {/if}
  <footer>Entwicklungsstand 0.1 · Simulierte Messwerte werden nicht gespeichert.</footer>
</main>
<style>
  :global(*){box-sizing:border-box} :global(body){margin:0;background:#f3f4f6;color:#20242a;font:15px system-ui,sans-serif}
  main{max-width:780px;margin:0 auto;padding:24px} header,.section-title,.actions{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
  h1{font-size:26px;margin:0} h2{font-size:18px;margin:12px 0} p{margin:8px 0 16px;color:#535d69} .mode,small,dt,footer{font-size:13px;color:#586270}
  section{background:white;border:1px solid #dfe3e8;border-radius:12px;padding:20px;margin:18px 0} label{display:block;margin-bottom:8px}
  select,button{font:inherit;padding:10px 14px;border-radius:7px} select{width:100%;border:1px solid #aeb7c3;background:white;color:#20242a} button{background:#275c93;color:white;border:0;cursor:pointer} button.secondary{background:#e5e9ef;color:#20242a}
  .samples,dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0 20px} .samples>div,dl>div{background:#f1f3f6;padding:12px;border-radius:7px} strong,dd{display:block;font-size:19px;margin:6px 0 0;font-variant-numeric:tabular-nums} dl{grid-template-columns:repeat(2,minmax(0,1fr))}
  aside{border-top:1px solid #dfe3e8;padding-top:8px} footer{text-align:center} @media(max-width:480px){main{padding:12px} .samples{grid-template-columns:1fr}}
</style>
