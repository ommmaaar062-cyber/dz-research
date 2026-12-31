// DZ RESEARCH — تصدير DOCX بحواشي سفلية حقيقية وPDF/معاينة A4
// التهميش أسفل كل صفحة: رقم مرجعي مرتفع (superscript) في النص يقابله
// نفس الرقم في هامش أسفل الصفحة نفسها، بترقيم تسلسلي يعاد تلقائيًا عند التحرير.
import { formatRef } from './engine.js';

export function ord(n){return ['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن'][n-1]||String(n);}

// كل فقرة لها مفتاح ثابت يربطها بهوامشها: intro:0 / matlab:<id>:0 / far3:<id>:0 / conclusion:0
export function researchBlocks(r){
  const blocks=[];
  blocks.push({kind:'cover',lines:[
    'الجمهورية الجزائرية الديمقراطية الشعبية','وزارة التعليم العالي والبحث العلمي',
    r.meta.university||'', r.meta.faculty||'', r.meta.department||'',
    '', r.analysis.title, '', r.meta.module?`مقياس: ${r.meta.module}`:'',
    r.meta.student?`إعداد الطالب: ${r.meta.student}`:'إعداد الطالب: ....................',
    r.meta.supervisor?`إشراف الأستاذ: ${r.meta.supervisor}`:'إشراف الأستاذ: ....................',
    r.meta.year||'السنة الجامعية: 2026 / 2027']});
  blocks.push({kind:'h1',text:'المقدمة'});
  (r.intro||'').split('\n').filter(Boolean).forEach((p,i)=>blocks.push({kind:'p',text:p,key:`intro:${i}`}));
  blocks.push({kind:'h1',text:'خطة البحث'});
  r.plan.forEach((b,i)=>{ blocks.push({kind:'p',text:`المبحث ${ord(i+1)}: ${b.title}`});
    b.matalib.forEach((m,j)=>blocks.push({kind:'p',text:`المطلب ${ord(j+1)}: ${m.title}`})); });
  r.plan.forEach((b,i)=>{
    blocks.push({kind:'h1',text:`المبحث ${ord(i+1)}: ${b.title}`});
    b.matalib.forEach((m,j)=>{
      blocks.push({kind:'h2',text:`المطلب ${ord(j+1)}: ${m.title}`});
      (m.content||'').split('\n\n').filter(Boolean).forEach((p,pi)=>blocks.push({kind:'p',text:p,key:`matlab:${m.id}:${pi}`}));
      (m.furou||[]).forEach((f,k)=>{
        blocks.push({kind:'h3',text:`الفرع ${ord(k+1)}: ${f.title}`});
        (f.content||'').split('\n\n').filter(Boolean).forEach((p,pi)=>blocks.push({kind:'p',text:p,key:`far3:${f.id}:${pi}`}));
      });
    });
  });
  blocks.push({kind:'h1',text:'الخاتمة'});
  (r.conclusion||'').split('\n').filter(Boolean).forEach((p,i)=>blocks.push({kind:'p',text:p,key:`conclusion:${i}`}));
  blocks.push({kind:'h1',text:'قائمة المراجع والمصادر'});
  (r.references||[]).forEach((ref,i)=>blocks.push({kind:'ref',text:`${i+1}. ${formatRef(ref,r.meta.citationStyle||'traditional')}`}));
  return blocks;
}

// ترتيب الهوامش حسب موضع مرجعها في النص وترقيمها تسلسليًا 1..N (يعاد عند أي تحرير/حذف)
// هامش بلا مرساة (بحوث قديمة) يوزع على فقرات المتن بالتساوي حتى يظهر أسفل صفحته.
export function numberedFootnotes(r){
  const blocks=researchBlocks(r);
  const pos=new Map(); blocks.forEach((b,i)=>{ if(b.key) pos.set(b.key,i); });
  const paraKeys=blocks.filter(b=>b.key && !b.key.startsWith('intro:') ).map(b=>b.key);
  const introKeys=blocks.filter(b=>b.key && b.key.startsWith('intro:')).map(b=>b.key);
  const anchors=introKeys.length?[...introKeys.slice(0,1),...paraKeys]:paraKeys;
  const list=(r.footnotes||[]).map((f,i)=>{
    let key=f.anchor && pos.has(f.anchor)?f.anchor:null;
    if(!key && anchors.length) key=anchors[Math.min(anchors.length-1, Math.floor(i*anchors.length/Math.max(1,(r.footnotes||[]).length)))];
    return {id:f.id||('fn'+i), text:f.text||'', anchor:key, order:pos.get(key)??1e9, seq:i};
  }).filter(f=>f.text.trim());
  list.sort((a,b)=>a.order-b.order || a.seq-b.seq);
  list.forEach((f,i)=>{ f.n=i+1; });
  return list;
}
export function footnotesByKey(r){
  const map=new Map();
  numberedFootnotes(r).forEach(f=>{ if(!map.has(f.anchor))map.set(f.anchor,[]); map.get(f.anchor).push(f); });
  return map;
}

// تقسيم البحث إلى صفحات A4: كل صفحة {lines, footnotes} وهوامشها هي هوامش
// المراجع المرتفعة الظاهرة في تلك الصفحة نفسها، مع حجز مساحتها أسفل الصفحة.
// measure(text,size,bold)->width بالبكسل؛ الافتراضي تقدير حروف للمعاينة/الاختبار.
export const PAGE={W:1240,H:1754,M:150,lineH:52,fnLineH:34,fnSize:23,bodySize:32};
export function paginateResearch(r, measure){
  const {W,H,M,lineH,fnLineH}=PAGE;
  const width=W-2*M;
  const meas=measure||((text,size)=>text.length*size*0.36);
  const wrap=(text,size,bold)=>{
    const words=String(text).split(/\s+/).filter(Boolean); const out=[]; let cur='';
    words.forEach(w=>{ const t=cur?cur+' '+w:w;
      if(meas(t,size,bold)>width && cur){out.push(cur);cur=w;} else cur=t; });
    if(cur)out.push(cur); return out.length?out:[''];
  };
  const byKey=footnotesByKey(r);
  // أسطر المتن مع أرقام الهوامش على آخر سطر من الفقرة المرساة
  const lines=[];
  researchBlocks(r).forEach(b=>{
    if(b.kind==='cover'){ lines.push({cover:b.lines}); return; }
    const size=b.kind==='h1'?40:b.kind==='h2'?36:b.kind==='h3'?32:PAGE.bodySize;
    const bold=b.kind.startsWith('h');
    if(b.kind==='h1') lines.push({text:'',size:20,bold:false});
    const wrapped=wrap(b.text,size,bold);
    wrapped.forEach((t,i)=>{
      const fns=(i===wrapped.length-1 && b.key)?(byKey.get(b.key)||[]):[];
      lines.push({text:t,size,bold,align:'right',fnRefs:fns.map(f=>f.n),footnotes:fns});
    });
  });
  const fnHeight=fns=>fns.length? 26 + fns.reduce((s,f)=>s+wrap(`${f.n}. ${f.text}`,PAGE.fnSize,false).length*fnLineH,0) : 0;
  const usable=H-2*M-70; // مساحة المتن + الهوامش (دون رقم الصفحة)
  const pages=[]; let cur={lines:[],footnotes:[]}; let used=0;
  const flush=()=>{ if(cur.lines.length||cur.footnotes.length)pages.push(cur); cur={lines:[],footnotes:[]}; used=0; };
  lines.forEach(l=>{
    if(l.cover){ flush(); pages.push({cover:l.cover,lines:[],footnotes:[]}); return; }
    const addFns=l.footnotes||[];
    const need=lineH + (fnHeight([...cur.footnotes,...addFns])-fnHeight(cur.footnotes));
    if(cur.lines.length && used+need>usable) flush();
    cur.lines.push(l); cur.footnotes.push(...addFns); used+=lineH+(fnHeight(cur.footnotes)-fnHeight(cur.footnotes.slice(0,cur.footnotes.length-addFns.length)));
  });
  flush();
  // لفّ نصوص هوامش كل صفحة بخط التهميش 10
  pages.forEach(pg=>{ pg.footnoteLines=(pg.footnotes||[]).flatMap(f=>wrap(`${f.n}. ${f.text}`,PAGE.fnSize,false).map((t,i)=>({text:t,n:f.n,first:i===0}))); });
  return pages;
}

export async function buildDocx(r, fmt={}){
  const docx = await import('docx');
  const {Document,Packer,Paragraph,TextRun,AlignmentType,FootnoteReferenceRun,PageNumber,Footer} = docx;
  const rtl = (r.meta.language||'ar')==='ar';
  const byKey=footnotesByKey(r);
  const numbered=numberedFootnotes(r);
  // حواشي حقيقية: Word يضعها أسفل الصفحة التي فيها الرقم المرتفع، خط 10 (20 نصف نقطة)
  const footnotes={};
  numbered.forEach(f=>{ footnotes[f.n]={children:[new Paragraph({
    children:[new TextRun({text:f.text,size:20,font:fmt.font||'Traditional Arabic'})],
    bidirectional:rtl,alignment:rtl?AlignmentType.RIGHT:AlignmentType.LEFT})]}; });
  const paras=[];
  const P=(text,size=28,bold=false,align,fnRefs=[])=>new Paragraph({
    children:[new TextRun({text,size,bold,font:fmt.font||'Traditional Arabic'}),
      ...fnRefs.map(n=>new FootnoteReferenceRun(n))],
    alignment:align||(rtl?AlignmentType.RIGHT:AlignmentType.LEFT), bidirectional:rtl,
    spacing:{line:Math.round(240*(fmt.spacing||1.5)),after:120}});
  researchBlocks(r).forEach(b=>{
    if(b.kind==='cover'){ b.lines.forEach((l,i)=>paras.push(P(l,i===5?36:28,i===5,AlignmentType.CENTER))); paras.push(P('',28)); }
    else if(b.kind==='h1') paras.push(P(b.text,32,true));
    else if(b.kind==='h2') paras.push(P(b.text,30,true));
    else if(b.kind==='h3') paras.push(P(b.text,28,true));
    else paras.push(P(b.text,28,false,undefined,(byKey.get(b.key)||[]).map(f=>f.n)));
  });
  const doc=new Document({
    footnotes,
    sections:[{
      properties:{page:{size:{width:11906,height:16838},margin:{top:1417,bottom:1417,left:1417,right:1417}}},
      footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.CENTER,
        children:[new TextRun({children:[PageNumber.CURRENT],size:20})]})]})},
      children:paras}]});
  return Packer.toBlob(doc);
}
export async function exportDocx(r, fmt={}){
  download(await buildDocx(r,fmt), `${safeName(r.analysis.title)}.docx`);
}

export async function exportPdf(r, fmt={}){
  const {jsPDF}=await import('jspdf');
  const {W,H,M,lineH,fnLineH,fnSize}=PAGE;
  const measCanvas=document.createElement('canvas').getContext('2d');
  const measure=(text,size,bold)=>{ measCanvas.font=`${bold?'bold ':''}${size}px "Traditional Arabic", Arial, sans-serif`;
    return measCanvas.measureText(text).width; };
  const pages=paginateResearch(r,measure);
  const pdf=new jsPDF({unit:'px',format:[W,H],hotfix:'px_scaling'});
  pages.forEach((pg,pi)=>{
    if(pi>0)pdf.addPage([W,H]);
    const canvas=document.createElement('canvas'); canvas.width=W; canvas.height=H;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,W,H); ctx.fillStyle='#111111'; ctx.direction='rtl';
    if(pg.cover){
      let y=M+60;
      pg.cover.forEach((l,i)=>{ if(!l){y+=46;return;}
        ctx.font=`${i===5?'bold ':''}${i===5?44:34}px "Traditional Arabic", Arial, sans-serif`;
        ctx.textAlign='center'; ctx.fillText(l,W/2,y); y+=i===5?84:64; });
    } else {
      let y=M+40;
      pg.lines.forEach(l=>{
        ctx.font=`${l.bold?'bold ':''}${l.size}px "Traditional Arabic", Arial, sans-serif`;
        ctx.textAlign='right'; ctx.fillText(l.text,W-M,y);
        // أرقام مرجعية مرتفعة (superscript) مباشرة بعد نهاية سطر الفقرة
        if(l.fnRefs&&l.fnRefs.length){
          const tw=measure(l.text,l.size,l.bold);
          ctx.font=`bold 20px Arial, sans-serif`; ctx.textAlign='right';
          ctx.fillText(l.fnRefs.join('،'), W-M-tw-6, y-16);
        }
        y+=lineH;
      });
      // التهميش أسفل هذه الصفحة: خط فاصل ثم هوامشها مرقمة بخط 10
      if(pg.footnoteLines&&pg.footnoteLines.length){
        const top=H-M-20-pg.footnoteLines.length*fnLineH;
        ctx.strokeStyle='#333'; ctx.lineWidth=2; ctx.beginPath();
        ctx.moveTo(W-M,top-16); ctx.lineTo(W-M-300,top-16); ctx.stroke();
        ctx.font=`${fnSize}px "Traditional Arabic", Arial, sans-serif`; ctx.textAlign='right';
        pg.footnoteLines.forEach((fl,i)=>ctx.fillText(fl.text,W-M,top+10+i*fnLineH));
      }
    }
    ctx.font='24px Arial'; ctx.textAlign='center'; ctx.fillText(String(pi+1),W/2,H-60);
    pdf.addImage(canvas.toDataURL('image/jpeg',0.92),'JPEG',0,0,W,H);
  });
  pdf.save(`${safeName(r.analysis.title)}.pdf`);
}
function safeName(s){return (s||'بحث').replace(/[\\/:*?"<>|]/g,'').slice(0,60)||'بحث';}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
