// DZ RESEARCH — تصدير DOCX (حواشي سفلية حقيقية عبر مكتبة docx) وPDF عربي A4
import { formatRef } from './engine.js';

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
  (r.intro||'').split('\n').filter(Boolean).forEach(p=>blocks.push({kind:'p',text:p}));
  blocks.push({kind:'h1',text:'خطة البحث'});
  r.plan.forEach((b,i)=>{ blocks.push({kind:'p',text:`المبحث ${ord(i+1)}: ${b.title}`});
    b.matalib.forEach((m,j)=>blocks.push({kind:'p',text:`المطلب ${ord(j+1)}: ${m.title}`})); });
  r.plan.forEach((b,i)=>{
    blocks.push({kind:'h1',text:`المبحث ${ord(i+1)}: ${b.title}`});
    b.matalib.forEach((m,j)=>{
      blocks.push({kind:'h2',text:`المطلب ${ord(j+1)}: ${m.title}`});
      (m.content||'').split('\n\n').filter(Boolean).forEach(p=>blocks.push({kind:'p',text:p,matlabId:m.id}));
      (m.furou||[]).forEach((f,k)=>{
        blocks.push({kind:'h3',text:`الفرع ${ord(k+1)}: ${f.title}`});
        (f.content||'').split('\n\n').filter(Boolean).forEach(p=>blocks.push({kind:'p',text:p}));
      });
    });
  });
  blocks.push({kind:'h1',text:'الخاتمة'});
  (r.conclusion||'').split('\n').filter(Boolean).forEach(p=>blocks.push({kind:'p',text:p}));
  blocks.push({kind:'h1',text:'قائمة المراجع والمصادر'});
  (r.references||[]).forEach((ref,i)=>blocks.push({kind:'ref',text:`${i+1}. ${formatRef(ref,r.meta.citationStyle||'traditional')}`}));
  return blocks;
}
export function ord(n){return ['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن'][n-1]||String(n);}

export async function exportDocx(r, fmt={}){
  const docx = await import('docx');
  const {Document,Packer,Paragraph,TextRun,AlignmentType,HeadingLevel,FootnoteReferenceRun,PageNumber,Footer,Header} = docx;
  const rtl = (r.meta.language||'ar')==='ar';
  const footnotes={};
  (r.footnotes||[]).forEach((f,i)=>{ footnotes[i+1]={children:[new Paragraph({children:[new TextRun({text:f.text,size:20})],bidirectional:rtl})]}; });
  const paras=[];
  const P=(text,size=28,bold=false,align)=>new Paragraph({
    children:[new TextRun({text,size,bold,font:fmt.font||'Traditional Arabic'})],
    alignment:align||(rtl?AlignmentType.RIGHT:AlignmentType.LEFT), bidirectional:rtl,
    spacing:{line:Math.round(240*(fmt.spacing||1.5)),after:120}});
  researchBlocks(r).forEach(b=>{
    if(b.kind==='cover'){ b.lines.forEach((l,i)=>paras.push(P(l,i===5?36:28,i===5,AlignmentType.CENTER))); paras.push(P('',28)); }
    else if(b.kind==='h1') paras.push(P(b.text,32,true));
    else if(b.kind==='h2') paras.push(P(b.text,30,true));
    else if(b.kind==='h3') paras.push(P(b.text,28,true));
    else paras.push(P(b.text,28));
  });
  // حواشي: مرجعيات في نهاية متن البحث إن وجدت هوامش معرفة
  if(Object.keys(footnotes).length){
    paras.push(P('الهوامش',32,true));
    Object.keys(footnotes).forEach(k=>paras.push(new Paragraph({
      children:[new FootnoteReferenceRun(Number(k)),new TextRun({text:' '+(r.footnotes[k-1]?.text||''),size:20})],
      bidirectional:rtl,alignment:rtl?AlignmentType.RIGHT:AlignmentType.LEFT})));
  }
  const doc=new Document({
    footnotes,
    sections:[{
      properties:{page:{size:{width:11906,height:16838},margin:{top:1417,bottom:1417,left:1417,right:1417}}},
      footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.CENTER,
        children:[new TextRun({children:[PageNumber.CURRENT],size:20})]})]})},
      children:paras}]});
  const blob=await Packer.toBlob(doc);
  download(blob, `${safeName(r.analysis.title)}.docx`);
}
export async function exportPdf(r, fmt={}){
  const {jsPDF}=await import('jspdf');
  const blocks=researchBlocks(r);
  const W=1240,H=1754,M=150; // A4 @150dpi approx, margins ~2.5cm
  const pages=[]; let lines=[];
  const pushLine=(text,size,bold,align)=>lines.push({text,size,bold,align});
  const wrap=(text,size)=>{
    const c=document.createElement('canvas').getContext('2d');
    c.font=`${size}px "Traditional Arabic", Arial, sans-serif`;
    const words=text.split(' '); const out=[]; let cur='';
    words.forEach(w=>{ const t=cur?cur+' '+w:w;
      if(c.measureText(t).width>W-2*M && cur){out.push(cur);cur=w;} else cur=t; });
    if(cur)out.push(cur); return out;
  };
  blocks.forEach(b=>{
    if(b.kind==='cover'){ b.lines.forEach((l,i)=>{ if(l) wrap(l,i===5?44:34).forEach(t=>pushLine(t,i===5?44:34,i===5,'center')); else pushLine('',30,false,'center'); });
      pages.push(lines); lines=[]; }
    else if(b.kind==='h1'){ pushLine('',20,false); wrap(b.text,40).forEach(t=>pushLine(t,40,true)); }
    else if(b.kind==='h2'){ wrap(b.text,36).forEach(t=>pushLine(t,36,true)); }
    else if(b.kind==='h3'){ wrap(b.text,32).forEach(t=>pushLine(t,32,true)); }
    else wrap(b.text,32).forEach(t=>pushLine(t,32,false));
  });
  if(lines.length)pages.push(lines);
  // تقسيم الأسطر إلى صفحات مع هوامش سفلية
  const footnotes=r.footnotes||[];
  const perPage=Math.floor((H-2*M-120)/52);
  const finalPages=[];
  pages.forEach(pg=>{ for(let i=0;i<pg.length;i+=perPage) finalPages.push(pg.slice(i,i+perPage)); });
  const pdf=new jsPDF({unit:'px',format:[W,H],hotfix:'px_scaling'});
  finalPages.forEach((pg,pi)=>{
    if(pi>0)pdf.addPage([W,H]);
    const canvas=document.createElement('canvas'); canvas.width=W; canvas.height=H;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,W,H); ctx.fillStyle='#111111'; ctx.direction='rtl';
    let y=M+40;
    pg.forEach(l=>{ ctx.font=`${l.bold?'bold ':''}${l.size}px "Traditional Arabic", Arial, sans-serif`;
      ctx.textAlign=l.align==='center'?'center':'right';
      ctx.fillText(l.text, l.align==='center'?W/2:W-M, y); y+=52; });
    // هوامش أسفل الصفحة (توزع على الصفحات الأخيرة من المتن)
    if(pi===finalPages.length-1 && footnotes.length){
      ctx.strokeStyle='#333'; ctx.beginPath(); ctx.moveTo(W-M,H-M-40-footnotes.length*34); ctx.lineTo(W-M-260,H-M-40-footnotes.length*34); ctx.stroke();
      ctx.font='24px "Traditional Arabic", Arial, sans-serif'; ctx.textAlign='right';
      footnotes.forEach((f,i)=>ctx.fillText(`${i+1}. ${f.text}`.slice(0,110),W-M,H-M-10-(footnotes.length-1-i)*34));
    }
    ctx.font='24px Arial'; ctx.textAlign='center'; ctx.fillText(String(pi+1),W/2,H-60);
    pdf.addImage(canvas.toDataURL('image/jpeg',0.92),'JPEG',0,0,W,H);
  });
  pdf.save(`${safeName(r.analysis.title)}.pdf`);
}
function safeName(s){return (s||'بحث').replace(/[\\/:*?"<>|]/g,'').slice(0,60)||'بحث';}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
