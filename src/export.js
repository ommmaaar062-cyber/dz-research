// DZ RESEARCH — تصدير DOCX بحواشي سفلية حقيقية وPDF/معاينة A4
// قواعد عمر (مثل جامعات الجزائر):
// - المقدمة في صفحة وحدها وبدون تهميش.
// - خطة البحث في صفحة وحدها.
// - كل مطلب يبدأ في صفحة جديدة (عنوان المبحث أعلى صفحة مطلبه الأول).
// - التهميش في جميع صفحات المطالب (واستمرارها) أسفل الصفحة، وترقيمه يتجدد كل صفحة: 1، 2، 3...
// - المقدمة نصف صفحة بلا أسئلة فرعية، مع إشكالية سؤال واحد حول البحث.
// - مراجع البحث 7–8 مراجع حقيقية، قائمتها النهائية مرتبة أبجديًا.
//   رقم مرتفع في النص يقابله نفس الرقم أسفل الصفحة نفسها.
import { formatRef, formatFootnote, sortRefsAlphabetical, selectReferences } from './engine.js';
import {orderBibliography,isFootnoteSystem,normalizeSystem} from './citation.js';
export function bibliographyRefs(r){
  const refs=selectReferences(r.references, r.meta.specialty, r.meta.topic, {caseStudy:!!r.meta.caseStudy});
  const appearance=(r.footnotes||[]).map(f=>f.refKey).filter(Boolean);
  const ids=refs.map(x=>x.id||(x.author+'|'+x.title));
  return orderBibliography(refs.map((x,i)=>({...x,id:ids[i]})),r.meta.citationStyle||'traditional',appearance);
}

export function ord(n){return ['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن'][n-1]||String(n);}

// كل فقرة لها مفتاح ثابت يربطها بهوامشها: matlab:<id>:0 / far3:<id>:0 / conclusion:0
// pageBreakBefore: بداية صفحة جديدة (مقدمة، خطة، كل مطلب، خاتمة، مراجع)
export function researchBlocks(r){
  const blocks=[];
  blocks.push({kind:'cover',section:'cover',logo:r.meta.logo||'',student:r.meta.student||'',university:r.meta.university||'',lines:[
    'الجمهورية الجزائرية الديمقراطية الشعبية','وزارة التعليم العالي والبحث العلمي',
    r.meta.university||'', r.meta.faculty||'', r.meta.department||'',
    '', r.analysis.title, '', r.meta.module?`مقياس: ${r.meta.module}`:'',
    r.meta.student?`إعداد الطالب: ${r.meta.student}`:'إعداد الطالب: ....................',
    r.meta.supervisor?`إشراف الأستاذ: ${r.meta.supervisor}`:'إشراف الأستاذ: ....................',
    r.meta.specialty?`التخصص: ${r.meta.specialty}`:'', r.meta.level||'',
    r.meta.docType==='master'?'مذكرة تخرج ماستر':r.meta.docType==='licence'?'مذكرة تخرج ليسانس':'',
    r.meta.year||'السنة الجامعية: 2026 / 2027']});
  // فهرس تلقائي (ميزة 16): صفحة وحدها بعد الغلاف
  blocks.push({kind:'h1',section:'toc',text:'فهرس المحتويات',pageBreakBefore:true});
  blocks.push({kind:'p',section:'toc',text:'المقدمة'});
  blocks.push({kind:'p',section:'toc',text:'خطة البحث'});
  r.plan.forEach((b,i)=>{ blocks.push({kind:'p',section:'toc',text:`المبحث ${ord(i+1)}: ${b.title}`});
    b.matalib.forEach((m,j)=>blocks.push({kind:'p',section:'toc',text:`    المطلب ${ord(j+1)}: ${m.title}`})); });
  blocks.push({kind:'p',section:'toc',text:'الخاتمة'});
  blocks.push({kind:'p',section:'toc',text:'قائمة المراجع والمصادر'});
  // المقدمة: صفحة وحدها، بدون تهميش
  blocks.push({kind:'h1',section:'intro',text:'المقدمة',pageBreakBefore:true});
  (r.intro||'').split('\n').filter(Boolean).forEach((p,i)=>blocks.push({kind:'p',section:'intro',text:p,key:`intro:${i}`}));
  // خطة البحث: صفحة وحدها
  blocks.push({kind:'h1',section:'plan',text:'خطة البحث',pageBreakBefore:true});
  blocks.push({kind:'p',section:'plan',text:'مقدمة'});
  r.plan.forEach((b,i)=>{ blocks.push({kind:'p',section:'plan',text:`المبحث ${ord(i+1)}: ${b.title}`});
    b.matalib.forEach((m,j)=>{ blocks.push({kind:'p',section:'plan',text:`المطلب ${ord(j+1)}: ${m.title}`});
      (m.furou||[]).forEach((f,k)=>blocks.push({kind:'p',section:'plan',text:`الفرع ${ord(k+1)}: ${f.title}`})); }); });
  blocks.push({kind:'p',section:'plan',text:'خاتمة'});
  blocks.push({kind:'p',section:'plan',text:'قائمة المراجع والمصادر'});
  // كل مطلب في صفحة وحدها: عنوان المبحث أعلى صفحة مطلبه الأول
  r.plan.forEach((b,i)=>{
    b.matalib.forEach((m,j)=>{
      if(j===0) blocks.push({kind:'h1',section:'mabhath',text:`المبحث ${ord(i+1)}: ${b.title}`,pageBreakBefore:true});
      blocks.push({kind:'h2',section:'matlab',matlabId:m.id,text:`المطلب ${ord(j+1)}: ${m.title}`,pageBreakBefore:j>0});
      (m.content||'').split('\n\n').filter(Boolean).forEach((p,pi)=>blocks.push({kind:'p',section:'matlab',matlabId:m.id,text:p,key:`matlab:${m.id}:${pi}`}));
      (m.furou||[]).forEach((f,k)=>{
        blocks.push({kind:'h3',section:'matlab',matlabId:m.id,text:`الفرع ${ord(k+1)}: ${f.title}`});
        (f.content||'').split('\n\n').filter(Boolean).forEach((p,pi)=>blocks.push({kind:'p',section:'matlab',matlabId:m.id,text:p,key:`far3:${f.id}:${pi}`}));
      });
    });
  });
  blocks.push({kind:'h1',section:'conclusion',text:'الخاتمة',pageBreakBefore:true});
  (r.conclusion||'').split('\n').filter(Boolean).forEach((p,i)=>blocks.push({kind:'p',section:'conclusion',text:p,key:`conclusion:${i}`}));
  blocks.push({kind:'h1',section:'references',text:'قائمة المراجع والمصادر',pageBreakBefore:true});
  bibliographyRefs(r).forEach((ref,i)=>blocks.push({kind:'ref',section:'references',text:`${i+1}. ${formatRef(ref,r.meta.citationStyle||'traditional')}`}));
  return blocks;
}

// ترتيب الهوامش حسب موضع مرجعها في النص. المقدمة بدون تهميش: أي هامش
// مرسًى في المقدمة (بحوث قديمة) لا يُعرض ولا يُصدَّر. الرقم المعروض يتجدد
// كل صفحة ويُحسب عند التقسيم إلى صفحات (pageN)، وn هنا ترتيب داخلي فقط
// (معرّف الحاشية في Word). هامش بلا مرساة يوزع على فقرات المتن.
export function numberedFootnotes(r){
  const blocks=researchBlocks(r);
  const pos=new Map(); blocks.forEach((b,i)=>{ if(b.key) pos.set(b.key,i); });
  const paraKeys=blocks.filter(b=>b.key && b.section==='matlab').map(b=>b.key);
  const list=(r.footnotes||[]).map((f,i)=>{
    if(f.anchor && (f.anchor.startsWith('intro:')||f.anchor.startsWith('conclusion:'))) return null; // المقدمة والخاتمة بدون تهميش
    let key=f.anchor && pos.has(f.anchor)?f.anchor:null;
    if(!key && paraKeys.length) key=paraKeys[Math.min(paraKeys.length-1, Math.floor(i*paraKeys.length/Math.max(1,(r.footnotes||[]).length)))];
    return {id:f.id||('fn'+i), text:f.text||'', anchor:key, refKey:f.refKey, order:pos.get(key)??1e9, seq:i};
  }).filter(f=>f && f.text.trim());
  list.sort((a,b)=>a.order-b.order || a.seq-b.seq);
  list.forEach((f,i)=>{ f.n=i+1; });
  return list;
}
export function footnotesByKey(r){
  const map=new Map();
  numberedFootnotes(r).forEach(f=>{ if(!map.has(f.anchor))map.set(f.anchor,[]); map.get(f.anchor).push(f); });
  return map;
}

// تقسيم البحث إلى صفحات A4 مع فواصل الصفحات الإلزامية، وترقيم تهميش
// يتجدد كل صفحة (1،2،3). كل صفحة {lines, footnotes, section} وهوامشها هي
// هوامش المراجع المرتفعة الظاهرة في تلك الصفحة نفسها، محجوزة المساحة أسفلها.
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
  const footnoteSys=isFootnoteSystem(r.meta.citationStyle||'traditional');
  const continuous=r.meta.footnoteNumbering==='continuous';
  let fnCounter=0;
  const lines=[];
  researchBlocks(r).forEach(b=>{
    if(b.kind==='cover'){ lines.push({cover:b.lines,logo:b.logo,student:b.student,university:b.university,section:'cover'}); return; }
    const size=b.kind==='h1'?40:b.kind==='h2'?36:b.kind==='h3'?32:PAGE.bodySize;
    const bold=b.kind.startsWith('h');
    // أنظمة المؤلف–السنة/الأرقام: الإحالة داخل النص نفسه، بلا حواشي سفلية
    const cites=(!footnoteSys&&b.key)?(byKey.get(b.key)||[]).map(f=>f.text).join(' '):'';
    const wrapped=wrap(cites?b.text+' '+cites:b.text,size,bold);
    wrapped.forEach((t,i)=>{
      const fns=(footnoteSys&&i===wrapped.length-1 && b.key)?(byKey.get(b.key)||[]):[];
      lines.push({text:t,size,bold,align:'right',section:b.section,matlabId:b.matlabId,
        breakBefore:!!b.pageBreakBefore && i===0, footnotes:fns});
    });
  });
  const fnHeight=fns=>fns.length? 26 + fns.reduce((s,f)=>s+wrap(`${f.pageN||1}. ${f.text}`,PAGE.fnSize,false).length*fnLineH,0) : 0;
  const usable=H-2*M-70;
  const pages=[]; let cur={lines:[],footnotes:[],section:null}; let used=0;
  const flush=()=>{ if(cur.lines.length||cur.footnotes.length)pages.push(cur); cur={lines:[],footnotes:[],section:null}; used=0; };
  lines.forEach(l=>{
    if(l.cover){ flush(); pages.push({cover:l.cover,logo:l.logo,student:l.student,university:l.university,lines:[],footnotes:[],section:'cover'}); return; }
    if(l.breakBefore) flush(); // صفحة جديدة: مقدمة/خطة/مطلب/خاتمة/مراجع
    const addFns=l.footnotes||[];
    const need=lineH + (fnHeight([...cur.footnotes,...addFns])-fnHeight(cur.footnotes));
    if(cur.lines.length && used+need>usable) flush();
    // ترقيم التهميش يتجدد كل صفحة: 1، 2، 3 داخل هذه الصفحة فقط
    const placed=addFns.map((f,k)=>({...f,pageN:continuous?++fnCounter:cur.footnotes.length+k+1}));
    const line={...l,footnotes:placed,fnRefs:placed.map(f=>f.pageN)};
    if(!cur.section) cur.section=l.section;
    cur.lines.push(line); cur.footnotes.push(...placed);
    used+=lineH+(fnHeight(cur.footnotes)-fnHeight(cur.footnotes.slice(0,cur.footnotes.length-placed.length)));
  });
  flush();
  // ضمان عمر: التهميش في جميع صفحات البحث — أي صفحة مطالب/خاتمة بلا هامش
  // (صفحة استمرار مثلًا، أو بحث قديم) يُضاف لها هامش من مراجع البحث 7–8
  // برقم مرتفع في آخر سطر محتوى فيها ونصه أسفل صفحتها، بترقيم يتجدد كل صفحة.
  // الغلاف والمقدمة وخطة البحث وقائمة المراجع بلا تهميش.
  const refs=selectReferences(r.references, r.meta.specialty, r.meta.topic, {caseStudy:!!r.meta.caseStudy});
  if(refs.length){
    const seen=new Set(); let prevKey=null; let cycle=0;
    pages.forEach(pg=>{
      (pg.footnotes||[]).forEach(f=>{ if(f.refKey){seen.add(f.refKey); prevKey=f.refKey;} cycle++; });
      const contentLines=footnoteSys?(pg.lines||[]).filter(l=>l.section==='matlab'):[];
      if(contentLines.length && !(pg.footnotes||[]).length){
        const ref=refs[cycle%refs.length]; cycle++;
        const key=ref.id||(ref.author+'|'+ref.title);
        const fn={id:'fn-page-'+cycle,anchor:null,refKey:key,pageN:continuous?++fnCounter:1,
          text:formatFootnote(ref,r.meta.citationStyle||'traditional',key===prevKey,seen.has(key))};
        const line=contentLines[contentLines.length-1];
        line.footnotes=[fn]; line.fnRefs=[fn.pageN];
        pg.footnotes=[fn];
        seen.add(key); prevKey=key;
      }
    });
  }
  pages.forEach(pg=>{ pg.footnoteLines=(pg.footnotes||[]).flatMap(f=>wrap(`${f.pageN}. ${f.text}`,PAGE.fnSize,false).map((t,i)=>({text:t,n:f.pageN,first:i===0}))); });
  return pages;
}

export async function buildDocx(r, fmt={}){
  const docx = await import('docx');
  const {Document,Packer,Paragraph,TextRun,AlignmentType,FootnoteReferenceRun,PageNumber,Footer} = docx;
  const rtl = (r.meta.language||'ar')==='ar';
  const byKey=footnotesByKey(r);
  const footnoteSys=isFootnoteSystem(r.meta.citationStyle||'traditional');
  const numbered=footnoteSys?numberedFootnotes(r):[];
  // حواشي حقيقية أسفل كل صفحة، خط 10 (20 نصف نقطة)؛ الترقيم يتجدد كل صفحة
  // عبر w:footnotePr/w:numRestart=eachPage في sectPr (يُحقن بعد التوليد).
  const footnotes={};
  numbered.forEach(f=>{ footnotes[f.n]={children:[new Paragraph({
    children:[new TextRun({text:f.text,size:20,font:fmt.font||'Traditional Arabic'})],
    bidirectional:rtl,alignment:rtl?AlignmentType.RIGHT:AlignmentType.LEFT})]}; });
  const paras=[];
  const P=(text,size=28,bold=false,align,fnRefs=[],pageBreakBefore=false)=>new Paragraph({
    children:[new TextRun({text,size,bold,font:fmt.font||'Traditional Arabic'}),
      ...fnRefs.map(n=>new FootnoteReferenceRun(n))],
    alignment:align||(rtl?AlignmentType.RIGHT:AlignmentType.LEFT), bidirectional:rtl,
    pageBreakBefore,
    spacing:{line:Math.round(240*(fmt.spacing||1.5)),after:120}});
  const {Table,TableRow,TableCell,WidthType}=docx;
  const mdTable=text=>{
    const rows=text.split('\n').filter(l=>l.trim().startsWith('|'))
      .map(l=>l.split('|').slice(1,-1).map(c=>c.trim()))
      .filter(r=>r.length&&!r.every(c=>/^-+$/.test(c)));
    if(rows.length<2)return null;
    const cell=(c,bold)=>new TableCell({children:[new Paragraph({
      children:[new TextRun({text:c,size:24,bold,font:fmt.font||'Traditional Arabic'})],
      bidirectional:rtl,alignment:rtl?AlignmentType.RIGHT:AlignmentType.LEFT})]});
    return new Table({width:{size:100,type:WidthType.PERCENTAGE},
      rows:rows.map((row,ri)=>new TableRow({children:row.map(c=>cell(c,ri===0))}))});
  };
  researchBlocks(r).forEach(b=>{
    if(b.kind==='cover'){
      if(b.logo&&docx.ImageRun){try{const data=Uint8Array.from(atob(b.logo.split(',')[1]||''),c=>c.charCodeAt(0));
        paras.push(new Paragraph({alignment:AlignmentType.CENTER,children:[new docx.ImageRun({data,transformation:{width:110,height:110}})]}));}catch(err){}}
      else if(b.university){const initials=b.university.replace(/^جامعة\s*/,'').split(/\s+/).slice(0,2).map(w=>w[0]).join(' ');
        paras.push(P(initials,36,true,AlignmentType.CENTER));}
      b.lines.forEach((l,i)=>paras.push(P(l,i===5?38:(l.startsWith('إعداد الطالب')?34:28),i===5||l.startsWith('إعداد الطالب'),AlignmentType.CENTER))); }
    else if(b.kind==='h1') paras.push(P(b.text,32,true,undefined,[],!!b.pageBreakBefore));
    else if(b.kind==='h2') paras.push(P(b.text,30,true,undefined,[],!!b.pageBreakBefore));
    else if(b.kind==='h3') paras.push(P(b.text,28,true));
    else if(b.text&&b.text.includes('|---')){ const t=mdTable(b.text); if(t)paras.push(t);
      (byKey.get(b.key)||[]).forEach(f=>paras.push(P('',28,false,undefined,[f.n]))); }
    else { const cites=(!footnoteSys&&b.key)?' '+(byKey.get(b.key)||[]).map(f=>f.text).join(' '):'';
      paras.push(P(b.text+cites,28,false,undefined,footnoteSys?(byKey.get(b.key)||[]).map(f=>f.n):[])); }
  });
  const doc=new Document({
    footnotes,
    sections:[{
      properties:{page:{size:{width:11906,height:16838},margin:{top:1417,bottom:1417,left:1417,right:1417}}},
      footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.CENTER,
        children:[new TextRun({children:[PageNumber.CURRENT],size:20})]})]})},
      children:paras}]});
  const blob=await Packer.toBlob(doc);
  return injectFootnoteRestart(blob, r.meta.footnoteNumbering==='continuous'?'continuous':'eachPage');
}
// حقن ترقيم التهميش المتجدد كل صفحة في word/document.xml داخل sectPr
export async function injectFootnoteRestart(blob, restart='eachPage'){
  const JSZip=(await import('jszip')).default;
  const zip=await JSZip.loadAsync(await blob.arrayBuffer());
  const file=zip.file('word/document.xml');
  if(!file) return blob;
  let xml=await file.async('string');
  if(!xml.includes('numRestart')){
    const fnPr=`<w:footnotePr><w:numRestart w:val="${restart}"/></w:footnotePr>`;
    // ترتيب CT_SectPr: بعد header/footerReference وقبل type/pgSz
    xml=xml.replace(/(<w:sectPr[^>]*>(?:<w:(?:header|footer)Reference[^>]*\/>)*)/,'$1'+fnPr);
  }
  zip.file('word/document.xml',xml);
  return zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
export async function exportDocx(r, fmt={}){
  download(await buildDocx(r,fmt), `${safeName(r.analysis.title)}.docx`);
}

export async function buildPdfBlob(r, fmt={}){
  const {jsPDF}=await import('jspdf');
  const {W,H,M,lineH,fnLineH,fnSize}=PAGE;
  const measCanvas=document.createElement('canvas').getContext('2d');
  const measure=(text,size,bold)=>{ measCanvas.font=`${bold?'bold ':''}${size}px "Traditional Arabic", Arial, sans-serif`;
    return measCanvas.measureText(text).width; };
  const pages=paginateResearch(r,measure);
  const pdf=new jsPDF({unit:'px',format:[W,H],hotfix:'px_scaling'});
  let logoImg=null;
  if(r.meta.logo){logoImg=await new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=r.meta.logo;});}
  pages.forEach((pg,pi)=>{
    if(pi>0)pdf.addPage([W,H]);
    const canvas=document.createElement('canvas'); canvas.width=W; canvas.height=H;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,W,H); ctx.fillStyle='#111111'; ctx.direction='rtl';
    if(pg.cover){
      let y=M+40;
      if(logoImg){ctx.drawImage(logoImg,W/2-70,y,140,140);y+=170;}
      else if(pg.university){ctx.strokeStyle='#0b3d5c';ctx.lineWidth=5;ctx.beginPath();ctx.arc(W/2,y+55,55,0,7);ctx.stroke();
        ctx.fillStyle='#0b3d5c';ctx.font='bold 40px Arial';ctx.textAlign='center';
        ctx.fillText(pg.university.replace(/^جامعة\s*/,'').split(/\s+/).slice(0,2).map(w=>w[0]).join(' '),W/2,y+70);ctx.fillStyle='#111111';y+=150;}
      y+=20;
      pg.cover.forEach((l,i)=>{ if(!l){y+=46;return;}
        ctx.font=`${(i===5||l.startsWith('إعداد الطالب'))?'bold ':''}${i===5?44:l.startsWith('إعداد الطالب')?40:34}px "Traditional Arabic", Arial, sans-serif`;
        ctx.textAlign='center'; ctx.fillText(l,W/2,y); y+=i===5?84:64; });
    } else {
      let y=M+40;
      pg.lines.forEach(l=>{
        ctx.font=`${l.bold?'bold ':''}${l.size}px "Traditional Arabic", Arial, sans-serif`;
        ctx.textAlign='right'; ctx.fillText(l.text,W-M,y);
        // رقم مرتفع في النص، يتجدد كل صفحة (1،2،3)
        if(l.fnRefs&&l.fnRefs.length){
          const tw=measure(l.text,l.size,l.bold);
          ctx.font=`bold 20px Arial, sans-serif`; ctx.textAlign='right';
          ctx.fillText(l.fnRefs.join('،'), W-M-tw-6, y-16);
        }
        y+=lineH;
      });
      // التهميش أسفل هذه الصفحة بترقيمها الخاص: خط فاصل ثم هوامشها بخط 10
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
  return pdf.output('blob');
}
export async function exportPdf(r, fmt={}){
  download(await buildPdfBlob(r,fmt),`${safeName(r.analysis.title)}.pdf`);
}
// دخول إلى ملف PDF عند إنجاز البحث (قاعدة عمر v2.3): يفتح الملف فعليًا
// في تبويب/عارض جديد، وعند حظر النوافذ أو داخل تطبيق أندرويد يُنزَّل.
export async function openPdf(r, fmt={}){
  const blob=await buildPdfBlob(r,fmt);
  const name=`${safeName(r.analysis.title)}.pdf`;
  if(window.DzAndroid&&window.DzAndroid.saveFile){ download(blob,name); return 'download'; }
  const url=URL.createObjectURL(blob);
  const win=window.open(url,'_blank');
  if(!win){ download(blob,name); setTimeout(()=>URL.revokeObjectURL(url),4000); return 'download'; }
  setTimeout(()=>URL.revokeObjectURL(url),120000);
  return 'opened';
}
function safeName(s){return (s||'بحث').replace(/[\\/:*?"<>|]/g,'').slice(0,60)||'بحث';}
function download(blob,name){
  // داخل تطبيق أندرويد: الحفظ في التنزيلات عبر الجسر الأصلي (blob لا يعمل في WebView)
  if(window.DzAndroid&&window.DzAndroid.saveFile){
    const r=new FileReader();
    r.onload=()=>window.DzAndroid.saveFile(name,String(r.result).split(',')[1]);
    r.readAsDataURL(blob); return;
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}

// عرض تقديمي PowerPoint من البحث (ميزة 2)
export async function exportPptx(r){
  const PptxGenJS=(await import('pptxgenjs')).default;
  const pptx=new PptxGenJS(); pptx.rtl=true;
  const NAVY='0B3D5C',GOLD='C9A227';
  const slide=(title,bullets,sub)=>{
    const sl=pptx.addSlide();
    sl.background={color:'FFFFFF'};
    sl.addShape('rect',{x:0,y:0,w:'100%',h:1.05,fill:{color:NAVY}});
    sl.addText(title,{x:0.4,y:0.18,w:9.2,h:0.7,fontSize:26,bold:true,color:'FFFFFF',align:'right',fontFace:'Arial'});
    if(sub)sl.addText(sub,{x:0.4,y:1.25,w:9.2,h:0.5,fontSize:16,color:GOLD,align:'right',fontFace:'Arial'});
    sl.addText((bullets||[]).filter(Boolean).map(t=>({text:String(t).slice(0,220),options:{bullet:true,breakLine:true}})),
      {x:0.5,y:sub?1.85:1.4,w:9,h:3.6,fontSize:17,color:'14202B',align:'right',fontFace:'Arial',lineSpacing:26});
    sl.addText('DZ RESEARCH',{x:0.4,y:5.25,w:9.2,h:0.3,fontSize:11,color:'888888',align:'center'});
    return sl;
  };
  slide(r.analysis.title,[r.meta.university,r.meta.faculty,r.meta.specialty,
    r.meta.student?('إعداد الطالب: '+r.meta.student):'',r.meta.supervisor?('إشراف الأستاذ: '+r.meta.supervisor):'',r.meta.year],
    r.meta.docType==='master'?'مذكرة تخرج ماستر':r.meta.docType==='licence'?'مذكرة تخرج ليسانس':'بحث جامعي');
  slide('الإشكالية',[r.analysis.problematique]);
  slide('الفرضيات',r.analysis.hypotheses||[]);
  slide('خطة البحث',r.plan.map((b,i)=>`المبحث ${ord(i+1)}: ${b.title}`));
  r.plan.forEach((b,i)=>{
    slide(`المبحث ${ord(i+1)}: ${b.title}`,b.matalib.map((m,j)=>`المطلب ${ord(j+1)}: ${m.title}`));
    b.matalib.forEach(m=>{
      const first=(m.content||'').split('\n\n')[0]||'';
      const sents=first.split(/(?<=[.؟])\s+/).slice(0,4);
      slide(m.title,sents.length?sents:[first.slice(0,220)]);
    });
  });
  slide('الخاتمة والنتائج',(r.conclusion||'').split('\n').filter(l=>/^\d\./.test(l.trim())).slice(0,6));
  slide('المراجع والمصادر',bibliographyRefs(r)
    .map(ref=>formatRef(ref,r.meta.citationStyle||'traditional')));
  slide('شكرًا لحسن إصغائكم',['أسئلتكم ومناقشتكم مرحب بها']);
  const blob=await pptx.write({outputType:'blob'});
  download(blob,`${safeName(r.analysis.title)}.pptx`);
}
export {download as downloadBlob, safeName};
