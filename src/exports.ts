import { jsPDF } from 'jspdf';
import { analyze } from './measurement';
import { latestBySpeed } from './profiles';
import type { CameraProfile } from './profiles';

const num=(n:number,d=3)=>n.toFixed(d);
const signed=(n:number)=> (n>0?'+':'')+n.toFixed(2);
const speed=(n:number)=>n===1?'1 s':n<1?num(1/n,2)+' s':'1/'+String(n)+' s';
const date=(s:string)=>new Date(s).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'});
const csvCell=(v:string|number)=>'"'+String(v).replace(/"/g,'""')+'"';
// Prevent spreadsheet formula interpretation of user-entered text.
const safeText=(v:string)=>/^[\s]*[=+\-@\t\r]/.test(v)?"'"+v:v;
const md=(v:string)=>v.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]!)).replace(/[\\|`*_\[\]]/g,c=>'\\'+c).replace(/\r?\n/g,' ');
export function exportName(camera:CameraProfile,ext:string) {
  const name=camera.name.replace(/[^\p{L}\p{N}._-]+/gu,'-').replace(/^[.-]+|[.-]+$/g,'').slice(0,80)||'Kamera';
  return name+'-ShutterLab.'+ext;
}
export function csvExport(camera:CameraProfile):string {
  const header=['Kamera','Seriennummer','Kameranotiz','Datum (ISO UTC)','Nenner Kamera','Messung 1 (us)','Messung 2 (us)','Messung 3 (us)','Mittelwert (us)','Standardabweichung (us)','Minimum (us)','Maximum (us)','Effektiver Nenner','Abweichung (EV)','Nenner Belichtungsmesser','Restabweichung (EV)','Messnotiz'];
  const rows=camera.measurements.map(m=>{
    const r=analyze(m.nominalDenominator,m.samplesUs);
    return [safeText(camera.name),safeText(camera.serialNumber),safeText(camera.notes),m.date,m.nominalDenominator,...m.samplesUs,num(r.meanUs),num(r.sdUs),r.minUs,r.maxUs,num(r.effective),signed(r.ev),r.recommended,signed(r.residualEv),safeText(m.notes)];
  });
  return '\uFEFF'+[header,...rows].map(row=>row.map(csvCell).join(';')).join('\r\n')+'\r\n';
}
export function markdownExport(camera:CameraProfile):string {
  const lines=['# '+md(camera.name),'','BeBlog ShutterLab – Messprotokoll','', 'Seriennummer: '+md(camera.serialNumber||'–'),'Bemerkungen: '+md(camera.notes||'–'),'','Messaufbau nicht kalibriert. Empfehlung auf Basis angenommener Drittelstufen.','','## Korrekturtabelle (letzte Werte)','','| Kamera | Effektiv | EV | Belichtungsmesser | Rest-EV |','|---|---|---:|---|---:|'];
  for(const m of latestBySpeed(camera)){
    const r=analyze(m.nominalDenominator,m.samplesUs);
    lines.push('| '+[speed(m.nominalDenominator),speed(Math.round(r.effective)),signed(r.ev),speed(r.recommended),signed(r.residualEv)].join(' | ')+' |');
  }
  lines.push('','## Messhistorie','', '| Datum | Kamera | Einzelwerte (µs) | Mittelwert (ms) | Stdabw. (ms) | EV | Bemerkung |','|---|---|---|---:|---:|---:|---|');
  for(const m of [...camera.measurements].sort((a,b)=>a.date.localeCompare(b.date))){
    const r=analyze(m.nominalDenominator,m.samplesUs);
    lines.push('| '+[date(m.date),speed(m.nominalDenominator),m.samplesUs.join(', '),num(r.meanUs/1000),num(r.sdUs/1000),signed(r.ev),md(m.notes)].join(' | ')+' |');
  }
  return lines.join('\n')+'\n';
}
export function pdfExport(camera:CameraProfile):Uint8Array {
  const rows=latestBySpeed(camera);
  if(!rows.length)throw new Error('Keine Messreihen vorhanden.');
  const pdf=new jsPDF({orientation:'landscape',unit:'mm',format:[85,55]});
  const perPage=5;
  const pages=Math.ceil(rows.length/perPage);
  const clip=(s:string,width:number)=>{let t=s;while(t.length>0&&pdf.getTextWidth(t)>width)t=t.slice(0,-1);return t===s?t:t.slice(0,-1)+'…';};
  for(let page=0;page<pages;page++){
    if(page)pdf.addPage([85,55],'landscape');
    pdf.setTextColor(35);pdf.setFont('helvetica','normal');pdf.setFontSize(7);
    pdf.text('BeBlog SHUTTERLAB',4,5);
    pdf.text(String(page+1)+'/'+pages,81,5,{align:'right'});
    pdf.setFont('helvetica','bold');pdf.setFontSize(11);
    pdf.text(clip(camera.name,77),4,10);
    pdf.setFont('helvetica','normal');pdf.setFontSize(6.5);
    pdf.text(clip(camera.serialNumber?'Nr. '+camera.serialNumber:'Korrekturkarte · letzte Messwerte',77),4,14);
    pdf.setDrawColor(150);pdf.line(4,16,81,16);
    pdf.setFontSize(7);pdf.setFont('helvetica','bold');
    pdf.text('Kamera',4,20);pdf.text('Belichtungsmesser',30,20);pdf.text('Rest-EV',81,20,{align:'right'});
    pdf.setFont('helvetica','normal');pdf.setFontSize(9);
    rows.slice(page*perPage,(page+1)*perPage).forEach((m,i)=>{
      const r=analyze(m.nominalDenominator,m.samplesUs),y=25+i*4.5;
      pdf.text(clip(speed(m.nominalDenominator),25),4,y);pdf.text(speed(r.recommended),30,y);pdf.text(signed(r.residualEv),81,y,{align:'right'});
    });
    pdf.line(4,45,81,45);pdf.setFontSize(6.5);
    pdf.text('Je 3 Messungen · nicht kalibriert · Drittelstufen',4,49);
    pdf.text('Stand: '+date(rows.reduce((a,b)=>a.date>b.date?a:b).date),4,52.5);
  }
  return new Uint8Array(pdf.output('arraybuffer'));
}
