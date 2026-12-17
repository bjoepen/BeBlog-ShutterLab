<script lang="ts">
  import { comparableSpeeds, compareMeasurements, measurementsAtSpeed } from './profiles';
  import type { CameraProfile } from './profiles';
  let { camera }: { camera: CameraProfile } = $props();
  let selected = $state<number | undefined>(undefined);
  let first = $state('');
  let second = $state('');
  let speeds = $derived(comparableSpeeds(camera));
  let nominal = $derived(selected !== undefined && speeds.includes(selected) ? selected : speeds[0]);
  let rows = $derived(nominal === undefined ? [] : measurementsAtSpeed(camera, nominal));
  let a = $derived(rows.find(m=>m.id===first) ?? rows[0]);
  let b = $derived(rows.find(m=>m.id===second && m.id!==a?.id) ?? [...rows].reverse().find(m=>m.id!==a?.id));
  let comparison = $derived(a && b ? compareMeasurements(a,b) : null);
  const fmt=(n:number,d=3)=>n.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
  const signed=(n:number,d=2)=>(n>0?'+':'')+fmt(n,d);
  const speed=(n:number)=>n===1?'1 s':'1/'+fmt(n,Number.isInteger(n)?0:1)+' s';
  const date=(s:string)=>new Date(s).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'medium'});
  function selectSpeed(e:Event){selected=Number((e.currentTarget as HTMLSelectElement).value);first='';second='';}
</script>
<details>
  <summary>Messreihen vergleichen</summary>
  {#if !speeds.length}
    <p>Für einen Vergleich sind mindestens zwei Messreihen derselben Verschlusszeit erforderlich.</p>
  {:else}
    <div class="fields">
      <label>Verschlusszeit<select value={nominal} onchange={selectSpeed}>{#each speeds as n}<option value={n}>{speed(n)}</option>{/each}</select></label>
      <label>Messreihe A<select value={a?.id} onchange={e=>{first=e.currentTarget.value;second='';}}>{#each rows as m}<option value={m.id}>{date(m.date)}{m.notes?' · '+m.notes:''}</option>{/each}</select></label>
      <label>Messreihe B<select value={b?.id} onchange={e=>second=e.currentTarget.value}>{#each rows.filter(m=>m.id!==a?.id) as m}<option value={m.id}>{date(m.date)}{m.notes?' · '+m.notes:''}</option>{/each}</select></label>
    </div>
    {#if comparison}
      <div class="table-wrap"><table>
        <thead><tr><th>Messgröße</th><th>A</th><th>B</th><th>Differenz B − A</th></tr></thead>
        <tbody>
          <tr><th>Mittelwert</th><td>{fmt(comparison.a.meanUs/1000)} ms</td><td>{fmt(comparison.b.meanUs/1000)} ms</td><td>{signed(comparison.deltaUs/1000,3)} ms</td></tr>
          <tr><th>Effektive Zeit</th><td>{speed(Math.round(comparison.a.effective))}</td><td>{speed(Math.round(comparison.b.effective))}</td><td>–</td></tr>
          <tr><th>Belichtungsabweichung</th><td>{signed(comparison.a.ev)} EV</td><td>{signed(comparison.b.ev)} EV</td><td>{signed(comparison.deltaEv)} EV</td></tr>
          <tr><th>Standardabweichung</th><td>{fmt(comparison.a.sdUs/1000)} ms</td><td>{fmt(comparison.b.sdUs/1000)} ms</td><td>{signed(comparison.deltaSdUs/1000,3)} ms</td></tr>
          <tr><th>Streuung (Min–Max)</th><td>{fmt(comparison.a.spreadEv,2)} EV</td><td>{fmt(comparison.b.spreadEv,2)} EV</td><td>{signed(comparison.b.spreadEv-comparison.a.spreadEv)} EV</td></tr>
          <tr><th>Belichtungsmesser</th><td>{speed(comparison.a.recommended)}</td><td>{speed(comparison.b.recommended)}</td><td>–</td></tr>
        </tbody>
      </table></div>
      <p>Positive EV-Differenz: Messreihe B ist länger belichtet als A. Drei Messungen erlauben nur eine erste Einschätzung der Wiederholgenauigkeit. Messaufbau nicht kalibriert.</p>
    {/if}
  {/if}
</details>
<style>
  details{margin-top:16px;border-top:1px solid #dfe3e8;padding-top:12px}
  summary{cursor:pointer;font-weight:600;margin-bottom:12px}
  .fields{display:grid;grid-template-columns:1fr 2fr 2fr;gap:12px}
  label{display:block;min-width:0;font-size:13px}
  select{display:block;width:100%;margin-top:6px;border:1px solid #aeb7c3;border-radius:7px;background:white;color:#20242a;font:inherit;padding:9px}
  .table-wrap{overflow-x:auto;margin-top:12px}
  table{width:100%;border-collapse:collapse;font-size:13px}
  th,td{text-align:left;padding:9px 6px;border-bottom:1px solid #e5e9ef}
  p{font-size:13px;color:#586270;margin-bottom:0}
  @media(max-width:850px){.fields{grid-template-columns:1fr}}
</style>
