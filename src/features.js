// DZ RESEARCH v2.0.0 — 20 ميزة جديدة (منطق نقي قابل للاختبار + خدمات حقيقية)
import {countWords} from './engine.js';

/* 1) مذكرة تخرج ليسانس/ماستر */
export const DOC_TYPES=[
 {id:'research',label:'بحث جامعي',pages:10},
 {id:'licence',label:'مذكرة تخرج ليسانس',pages:40},
 {id:'master',label:'مذكرة تخرج ماستر',pages:70}];
export function thesisStructure(docType){
 if(docType==='licence')return{mabahith:3,matalib:3,note:'مذكرة ليسانس: مقدمة نصف صفحة، 3 مباحث، جانب تطبيقي، خاتمة ومراجع 7–8.'};
 if(docType==='master')return{mabahith:4,matalib:3,note:'مذكرة ماستر: مقدمة نصف صفحة، 4 مباحث (دراسة الحالة اختيارية)، خاتمة ومراجع 7–8.'};
 return{mabahith:3,matalib:3,note:'بحث جامعي: مباحث ومطالب، مقدمة نصف صفحة، تهميش أسفل كل صفحة.'};
}

/* 3) كشف التشابه والتكرار داخل البحث */
const norm=s=>(s||'').toLowerCase().replace(/[ً-ٰٟ]/g,'').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
export function researchParagraphs(r){
 const out=[];
 (r.intro||'').split(/\n+/).filter(Boolean).forEach((t,i)=>out.push({where:'المقدمة',text:t}));
 (r.plan||[]).forEach((b,bi)=>b.matalib.forEach((m,mi)=>{
   (m.content||'').split(/\n\n+/).filter(Boolean).forEach(t=>out.push({where:`المبحث ${bi+1} / المطلب ${mi+1}: ${m.title}`,text:t}));
   (m.furou||[]).forEach(f=>(f.content||'').split(/\n\n+/).filter(Boolean).forEach(t=>out.push({where:`فرع: ${f.title}`,text:t})));
 }));
 (r.conclusion||'').split(/\n+/).filter(Boolean).forEach(t=>out.push({where:'الخاتمة',text:t}));
 return out;
}
function shingles(text,n=5){const w=norm(text).split(' ').filter(Boolean);const s=new Set();
 for(let i=0;i+n<=w.length;i++)s.add(w.slice(i,i+n).join(' '));return s;}
export function similarityReport(r){
 const paras=researchParagraphs(r).filter(p=>norm(p.text).split(' ').length>=12);
 const sets=paras.map(p=>shingles(p.text));
 const pairs=[];let dupWords=0;
 for(let i=0;i<paras.length;i++)for(let j=i+1;j<paras.length;j++){
   const a=sets[i],b=sets[j];if(!a.size||!b.size)continue;
   let inter=0;a.forEach(x=>{if(b.has(x))inter++;});
   const sim=inter/Math.min(a.size,b.size);
   if(sim>=0.25){pairs.push({a:paras[i].where,b:paras[j].where,similarity:Math.round(sim*100),
     excerpt:paras[j].text.slice(0,120)});dupWords+=Math.round(sim*norm(paras[j].text).split(' ').length);}
 }
 const totalWords=paras.reduce((s,p)=>s+norm(p.text).split(' ').length,0)||1;
 return{paragraphs:paras.length,totalWords,pairs:pairs.sort((x,y)=>y.similarity-x.similarity),
   percent:Math.min(100,Math.round(dupWords/totalWords*100))};
}

/* 4) ترجمة البحث */
const HEADINGS={ar:{intro:'المقدمة',plan:'خطة البحث',conclusion:'الخاتمة',refs:'قائمة المراجع والمصادر',mabhath:'المبحث',matlab:'المطلب'},
 fr:{intro:'Introduction',plan:'Plan de recherche',conclusion:'Conclusion',refs:'Bibliographie',mabhath:'Section',matlab:'Sous-section'},
 en:{intro:'Introduction',plan:'Research plan',conclusion:'Conclusion',refs:'References',mabhath:'Section',matlab:'Subsection'}};
export function translateHeadings(lang){return HEADINGS[lang]||HEADINGS.ar;}
export async function translateText(text,from,to){
 // MyMemory free API (حقيقي عند توفر الإنترنت) — يقطع النص لأجزاء
 const chunks=[];let cur='';
 for(const sen of String(text).split(/(?<=[.؟!?])\s+/)){if((cur+' '+sen).length>450){chunks.push(cur);cur=sen;}else cur=(cur+' '+sen).trim();}
 if(cur)chunks.push(cur);
 const out=[];
 for(const c of chunks.slice(0,40)){
   const res=await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(c)}&langpair=${from}|${to}`);
   if(!res.ok)throw new Error('translation api '+res.status);
   const j=await res.json();
   const t=j?.responseData?.translatedText;
   if(!t||/INVALID|QUERY LENGTH|MYMEMORY WARNING/i.test(t))throw new Error('translation unavailable');
   out.push(t);
 }
 return out.join(' ');
}

/* 5) جداول ورسوم بيانية */
export function parseTableData(text){
 return String(text||'').split('\n').map(l=>l.split(/[,\t;|]/).map(x=>x.trim())).filter(r=>r.length&&r.some(Boolean));
}
export function chartBars(rows){
 // rows: [label, value] من الصف الثاني
 const data=rows.slice(1).map(r=>({label:r[0]||'',value:parseFloat(String(r[1]||'').replace(',','.'))||0})).filter(d=>d.label);
 const max=Math.max(1,...data.map(d=>d.value));
 return data.map(d=>({...d,pct:Math.round(d.value/max*100)}));
}
export function markdownTable(rows){
 if(!rows.length)return'';
 const head='| '+rows[0].join(' | ')+' |';
 const sep='|'+rows[0].map(()=>'---').join('|')+'|';
 const body=rows.slice(1).map(r=>'| '+r.join(' | ')+' |').join('\n');
 return [head,sep,body].filter(Boolean).join('\n');
}

/* 6) استبيان وتحليل نتائج */
export function analyzeSurvey(questions,responses){
 // responses: [{answers:{qid:value}}]
 return questions.map(q=>{
   const vals=responses.map(r=>r.answers?.[q.id]).filter(v=>v!==undefined&&v!=='');
   if(q.type==='scale'){
     const nums=vals.map(Number).filter(n=>!isNaN(n));
     const avg=nums.length?nums.reduce((a,b)=>a+b,0)/nums.length:0;
     return{...q,count:nums.length,average:Math.round(avg*100)/100,
       distribution:[1,2,3,4,5].map(n=>({label:String(n),count:nums.filter(x=>x===n).length,
         pct:nums.length?Math.round(nums.filter(x=>x===n).length/nums.length*100):0}))};
   }
   const opts=q.options?.length?q.options:[...new Set(vals)];
   return{...q,count:vals.length,distribution:opts.map(o=>({label:o,count:vals.filter(v=>v===o).length,
     pct:vals.length?Math.round(vals.filter(v=>v===o).length/vals.length*100):0}))};
 });
}
export function parseSurveyCsv(text,questions){
 const lines=String(text||'').split('\n').map(l=>l.trim()).filter(Boolean);
 if(lines.length<2)return[];
 const head=lines[0].split(/[,\t;]/).map(h=>h.trim());
 return lines.slice(1).map((l,i)=>{
   const cells=l.split(/[,\t;]/).map(c=>c.trim());const answers={};
   questions.forEach((q,qi)=>{const idx=head.findIndex(h=>h===q.text||h===q.id);answers[q.id]=cells[idx>=0?idx:qi]??'';});
   return{id:'resp-'+i,answers};
 });
}
export function surveySummaryText(questions,responses){
 const a=analyzeSurvey(questions,responses);
 let t=`نتائج الاستبيان (عدد المستجيبين: ${responses.length}):\n`;
 a.forEach((q,i)=>{t+=`\n${i+1}. ${q.text}\n`;
   if(q.type==='scale')t+=`المتوسط الحسابي: ${q.average} من 5 (عدد الإجابات: ${q.count}).\n`;
   q.distribution.forEach(d=>{t+=`- ${d.label}: ${d.count} (${d.pct}%).\n`;});});
 return t;
}

/* 7) مشاركة البحث برابط */
export function encodeShare(r){
 const json=JSON.stringify(r);
 const b64=btoa(unescape(encodeURIComponent(json)));
 return b64.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
export function decodeShare(s){
 const b64=s.replace(/-/g,'+').replace(/_/g,'/');
 return JSON.parse(decodeURIComponent(escape(atob(b64))));
}

/* 8) قوالب جامعات + 19) ألوان جامعية */
export const UNIVERSITY_PRESETS=[
 {id:'standard',label:'القالب الجامعي الجزائري القياسي',font:'Traditional Arabic',spacing:1.5,accent:'#0b3d5c',gold:'#c9a227'},
 {id:'algiers3',label:'جامعة الجزائر 3 — اقتصاد وتجارة',font:'Traditional Arabic',spacing:1.5,accent:'#0a5c4e',gold:'#c9a227'},
 {id:'oran2',label:'جامعة وهران 2',font:'Arial',spacing:1.5,accent:'#5b2a86',gold:'#d4af37'},
 {id:'constantine2',label:'جامعة قسنطينة 2',font:'Traditional Arabic',spacing:2,accent:'#7a1f1f',gold:'#c9a227'},
 {id:'setif1',label:'جامعة سطيف 1',font:'Times New Roman',spacing:1.5,accent:'#14406b',gold:'#b8860b'},
 {id:'bejaia',label:'جامعة بجاية',font:'Arial',spacing:1.15,accent:'#0e6b7a',gold:'#e0a100'}];
export const THEMES=[
 {id:'navy',label:'كحلي وذهبي',accent:'#0b3d5c',gold:'#c9a227'},
 {id:'green',label:'أخضر جامعي',accent:'#166534',gold:'#c9a227'},
 {id:'deepgreen',label:'أخضر غامق',accent:'#14532d',gold:'#22c55e'},
 {id:'rust',label:'طيني',accent:'#8f3d1a',gold:'#e0a100'},
 {id:'slate',label:'رمادي أكاديمي',accent:'#3c4f61',gold:'#c9a227'}];

/* 11) تلخيص نص/PDF محليًا (استخراجي) */
export function summarizeText(text,maxSentences=8){
 const sentences=String(text||'').split(/(?<=[.؟!?])\s+/).map(s=>s.trim()).filter(s=>s.split(/\s+/).length>=6);
 if(sentences.length<=maxSentences)return sentences.join(' ');
 const freq={};
 norm(text).split(' ').filter(w=>w.length>3).forEach(w=>freq[w]=(freq[w]||0)+1);
 const scored=sentences.map((s,i)=>({s,i,score:norm(s).split(' ').reduce((a,w)=>a+(freq[w]||0),0)/Math.max(1,s.split(/\s+/).length)}));
 return scored.sort((a,b)=>b.score-a.score).slice(0,maxSentences).sort((a,b)=>a.i-b.i).map(x=>x.s).join(' ');
}
export async function extractPdfText(file){
 const pdfjs=await import('pdfjs-dist');
 const worker=(await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
 pdfjs.GlobalWorkerOptions.workerSrc=worker;
 const buf=await file.arrayBuffer();
 const doc=await pdfjs.getDocument({data:buf}).promise;
 let text='';
 for(let p=1;p<=Math.min(doc.numPages,60);p++){
   const page=await doc.getPage(p);
   const tc=await page.getTextContent();
   text+=tc.items.map(i=>i.str).join(' ')+'\n';
 }
 return{text,pages:doc.numPages};
}

/* 12) أسئلة المناقشة المتوقعة */
export function defenseQuestions(r){
 const a=r.analysis||{};const topic=r.meta?.topic||a.title||'الموضوع';
 const qs=[
  {q:'ما سبب اختيارك لهذا الموضوع؟',a:(a.reasons||[]).join(' ')||`لحداثة موضوع «${topic}» وارتباطه بالتخصص والسياق الجزائري.`},
  {q:'ما إشكالية بحثك وكيف أجبت عنها؟',a:a.problematique||''},
  {q:'ما المنهج الذي اعتمدته ولماذا؟',a:a.method||''},
  {q:'ما أهم النتائج التي توصلت إليها؟',a:(r.conclusion||'').split('\n').filter(l=>/^\d\./.test(l.trim())).slice(0,4).join(' ')||'راجع خاتمة البحث: النتائج مرقمة فيها.'},
  {q:'هل تحققت فرضياتك؟',a:(a.hypotheses||[]).map((h,i)=>`الفرضية ${i+1}: ${h}`).join(' ')},
  {q:'ما حدود بحثك؟',a:a.limits||''},
  {q:'ما الإضافة العلمية لبحثك؟',a:`معالجة منظمة لموضوع «${topic}» في السياق الجزائري بمراجع حقيقية متحقق منها، وربط الإطار النظري بالجانب التطبيقي.`},
  {q:'كيف اخترت مراجعك؟',a:`اعتمدت ${(r.references||[]).length} مراجع حقيقية (7–8) متحققًا منها أكثر من 3 مرات، بأولوية جزائرية وعربية، والأجنبي منها مترجم مع الأصل.`},
  {q:'ما الصعوبات التي واجهتك؟',a:'قلة الدراسات الجزائرية الميدانية في بعض الجوانب، وصعوبة الحصول على بيانات حديثة، وقد عولج ذلك بالاعتماد على مصادر محكمة ومتاحة.'},
  {q:'ما آفاق البحث المستقبلية؟',a:'إجراء دراسات ميدانية أوسع بعينات أكبر، وتوسيع المقارنة بين قطاعات وولايات متعددة.'}];
 (r.plan||[]).forEach((b,i)=>qs.push({q:`لخّص لي المبحث ${i+1}: ${b.title}`,
   a:b.matalib.map(m=>m.title).join('، ')+'.'}));
 return qs;
}

/* 13) مقارنة خطة بخطط جامعات */
export const PLAN_TEMPLATES=[
 {id:'classic',label:'الخطة الكلاسيكية الجزائرية',mabahith:['الإطار النظري والمفاهيمي','تحليل الموضوع في السياق الجزائري','الجانب التطبيقي والتحليل']},
 {id:'imrad',label:'خطة IMRAD معدّلة بالمباحث',mabahith:['الإطار النظري والدراسات السابقة','المنهجية وأدوات الدراسة','عرض النتائج ومناقشتها']},
 {id:'law',label:'خطة الحقوق (ثنائية)',mabahith:['الإطار القانوني والمفاهيمي','التطبيقات والاجتهاد القضائي']},
 {id:'master',label:'خطة مذكرة ماستر موسعة',mabahith:['الإطار النظري والمفاهيمي','تحليل الموضوع','الجانب التطبيقي والتحليل','النتائج والتوصيات']}];
export function comparePlan(plan){
 return PLAN_TEMPLATES.map(t=>({template:t,
   match:Math.round(Math.min(plan.length,t.mabahith.length)/Math.max(plan.length,t.mabahith.length)*100),
   yours:plan.map(b=>b.title)}));
}

/* 14) مراجع ASJP مباشرة */
export function asjpSearchLinks(topic){
 const q=encodeURIComponent(topic||'');
 return[
  {label:'بحث في ASJP عن الموضوع',url:`https://www.asjp.cerist.dz/en/search?search=${q}`},
  {label:'مجلات ASJP — كل المجالات',url:'https://www.asjp.cerist.dz/en/PresentationRevue'},
  {label:'مقالات جزائرية PDF (site:asjp.cerist.dz)',url:`https://www.google.com/search?q=${encodeURIComponent('site:asjp.cerist.dz '+topic+' pdf')}`}];
}

/* 15) تصحيح لغوي */
const SPELL_FIXES=[[/انشاء/g,'إنشاء'],[/الاشكالية/g,'الإشكالية'],[/اشكالية/g,'إشكالية'],
 [/الجامعه/g,'الجامعة'],[/المدرسه/g,'المدرسة'],[/لاكن/g,'لكن'],[/هاذا/g,'هذا'],
 [/هاذه/g,'هذه'],[/ذالك/g,'ذلك'],[/ان شاء الله/g,'إن شاء الله'],[/\s+([،.؟!؛:])/g,'$1'],
 [/([،.؟!؛:])(?=\S)/g,'$1 '],[/\s{2,}/g,' ']];
export function proofreadLocal(text){
 let out=String(text||'');const fixes=[];
 for(const [re,to] of SPELL_FIXES){const before=out;out=out.replace(re,to);if(out!==before)fixes.push(to);}
 return{text:out.trim(),fixes};
}
export async function proofreadApi(text,lang='ar'){
 const body=new URLSearchParams({text:String(text).slice(0,4000),language:lang==='ar'?'ar':lang==='fr'?'fr':'en-US'});
 const res=await fetch('https://api.languagetool.org/v2/check',{method:'POST',body});
 if(!res.ok)throw new Error('languagetool '+res.status);
 const j=await res.json();
 return (j.matches||[]).map(m=>({message:m.message,offset:m.offset,length:m.length,
   context:String(text).slice(Math.max(0,m.offset-20),m.offset+m.length+20),
   replacements:(m.replacements||[]).slice(0,3).map(r=>r.value)}));
}

/* 20) إحصائيات */
export function statsOf(researches){
 const list=researches||[];
 return{count:list.length,
  pages:list.reduce((s,r)=>s+(r.estimatedPages||0),0),
  words:list.reduce((s,r)=>s+(r.wordCount||countWords(r)),0),
  references:list.reduce((s,r)=>s+(r.references?.length||0),0),
  footnotes:list.reduce((s,r)=>s+(r.footnotes?.length||0),0),
  bySpecialty:Object.entries(list.reduce((m,r)=>{const k=r.meta?.specialty||'غير محدد';m[k]=(m[k]||0)+1;return m;},{}))};
}

/* 10+18) منشورات الطلبة + حفظ سحابي عبر Supabase (جداول dzr_*)
   يحتاج تشغيل supabase/dzr-tables.sql مرة واحدة؛ بدونها يعمل محليًا بصدق. */
const SB_URL='https://arueuekhjustvecsrkwp.supabase.co';
const SB_ANON='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFydWV1ZWtoanVzdHZlY3Nya3dwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2NDM1MTIsImV4cCI6MjExNDIxOTUxMn0.DA1qxWirTKxxUB3r6uyUWHJhF0-vmWsl_WsyqqkeAKI';
let sbToken=null;
async function sbAuth(){
 if(sbToken)return sbToken;
 const res=await fetch(`${SB_URL}/auth/v1/signup`,{method:'POST',
   headers:{apikey:SB_ANON,'Content-Type':'application/json'},body:JSON.stringify({})});
 if(!res.ok)throw new Error('auth '+res.status);
 const j=await res.json();sbToken=j.access_token;return sbToken;
}
async function sb(table,method,body,query=''){
 const token=await sbAuth();
 const res=await fetch(`${SB_URL}/rest/v1/${table}${query}`,{method,
   headers:{apikey:SB_ANON,Authorization:`Bearer ${token}`,'Content-Type':'application/json',
     Prefer:method==='POST'?'return=representation':''},
   body:body?JSON.stringify(body):undefined});
 if(!res.ok)throw new Error(table+' '+res.status);
 return res.status===204?null:res.json();
}
export async function cloudPosts(){return sb('dzr_posts','GET',null,'?select=*&order=created_at.desc&limit=50');}
export async function cloudPublishPost(post){return sb('dzr_posts','POST',post);}
export async function cloudSaveResearch(deviceId,research){
 return sb('dzr_researches','POST',{device_id:deviceId,title:research.analysis?.title||'بحث',data:research});
}
export async function cloudLoadResearches(deviceId){
 return sb('dzr_researches','GET',null,`?device_id=eq.${encodeURIComponent(deviceId)}&select=*&order=created_at.desc&limit=50`);
}
export function deviceId(){
 let id=localStorage.getItem('dzr_device_id');
 if(!id){id='dzr-'+Math.random().toString(36).slice(2,10);localStorage.setItem('dzr_device_id',id);}
 return id;
}
