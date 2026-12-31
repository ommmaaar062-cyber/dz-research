import React,{useState,useEffect,useMemo,useRef} from 'react';
import {UNIVERSITIES,SPECIALTIES,LEVELS,CITATION_STYLES,ASJP_JOURNALS} from './data.js';
import {analyzeTopic,proposePlan,generateResearch,fetchReferences,formatRef,sortRefsAlphabetical,selectReferences,countWords,rephraseLocal,verifyReference,ORIGIN_LABEL} from './engine.js';
import {exportDocx,exportPdf,ord,paginateResearch,numberedFootnotes} from './export.js';

const I={
 home:'M3 11l9-8 9 8v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z',
 plus:'M12 5v14M5 12h14',
 book:'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 4.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
 lib:'M4 3v18M8 3v18M12 4l5 17M4 21h16',
 uni:'M12 3L2 8l10 5 10-5zM6 10v6c0 2 12 2 12 0v-6M22 8v7',
 spec:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 help:'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20zM9.5 9a2.5 2.5 0 1 1 3.4 2.3c-.8.3-.9 1-.9 1.7M12 17h.01',
 user:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
 search:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
 trash:'M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 11v6M14 11v6',
 edit:'M17 3l4 4L8 20l-5 1 1-5z',
 down:'M12 3v12M6 11l6 6 6-6M4 21h16',
 check:'M20 6L9 17l-5-5',
 refresh:'M21 12a9 9 0 1 1-3-6.7M21 3v6h-6',
 sun:'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19',
 moon:'M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z',
 admin:'M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z',
 file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h6'
};
const Icon=({d,s=22})=>(<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>);
const Logo=({s=44})=>(<svg width={s} height={s} viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="14" fill="#0b3d5c"/><path d="M18 14h14a14 14 0 0 1 0 28H18z" fill="none" stroke="#fff" strokeWidth="5"/><path d="M36 42l12 12" stroke="#c9a227" strokeWidth="6" strokeLinecap="round"/><circle cx="34" cy="30" r="10" fill="none" stroke="#c9a227" strokeWidth="4"/></svg>);

const load=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));

export default function App(){
  const [view,setView]=useState('home');
  const [dark,setDark]=useState(()=>load('dzr_dark',false));
  const [lang,setLang]=useState(()=>load('dzr_lang','ar'));
  const [researches,setResearches]=useState(()=>load('dzr_researches',[]));
  const [profile,setProfile]=useState(()=>load('dzr_profile',{name:'',email:'',university:'',specialty:'',aiKey:''}));
  const [custom,setCustom]=useState(()=>load('dzr_custom',{universities:[],specialties:[],library:[]}));
  const [current,setCurrent]=useState(null);
  const [toast,setToast]=useState('');
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';save('dzr_dark',dark);},[dark]);
  useEffect(()=>{save('dzr_lang',lang);document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';},[lang]);
  useEffect(()=>save('dzr_researches',researches),[researches]);
  useEffect(()=>save('dzr_profile',profile),[profile]);
  useEffect(()=>save('dzr_custom',custom),[custom]);
  const notify=m=>{setToast(m);setTimeout(()=>setToast(''),3500);};
  const upsert=r=>{r.updatedAt=new Date().toISOString();r.wordCount=countWords(r);r.estimatedPages=Math.max(1,Math.round(r.wordCount/300));
    setResearches(prev=>{const i=prev.findIndex(x=>x.id===r.id); if(i>=0){const c=[...prev];c[i]=r;return c;} return [r,...prev];}); setCurrent({...r});};
  const nav=[['home','الرئيسية',I.home],['new','بحث جديد',I.plus],['mine','بحوثي السابقة',I.file],['library','المكتبة العلمية',I.lib],
    ['universities','الجامعات الجزائرية',I.uni],['specialties','التخصصات',I.spec],['help','المساعدة',I.help],['account','حسابي',I.user],['admin','الإدارة',I.admin]];
  return(<div className="app">
    <header className="topbar">
      <button className="brand" onClick={()=>setView('home')}><Logo s={40}/><span><b>DZ RESEARCH</b><small>أنجز بحثك الجامعي باحترافية</small></span></button>
      <div className="top-actions">
        <select aria-label="اللغة" value={lang} onChange={e=>setLang(e.target.value)}>
          <option value="ar">العربية</option><option value="fr">Français</option><option value="en">English</option></select>
        <button className="icon-btn" aria-label="الوضع الليلي" onClick={()=>setDark(!dark)}><Icon d={dark?I.sun:I.moon}/></button>
      </div>
    </header>
    <nav className="mainnav">{nav.map(([v,l,ic])=>(
      <button key={v} className={view===v?'active':''} onClick={()=>setView(v)}><Icon d={ic} s={19}/>{l}</button>))}</nav>
    <main>
      {view==='home'&&<Home go={setView} count={researches.length}/>}
      {view==='new'&&<NewResearch custom={custom} profile={profile} onDone={r=>{upsert(r);setView('editor');notify('تم إنشاء البحث — يمكنك تحريره وتصديره');}} notify={notify}/>}
      {view==='mine'&&<Mine researches={researches} setResearches={setResearches} open={r=>{setCurrent(r);setView('editor');}} notify={notify}/>}
      {view==='editor'&&current&&<Editor r={current} save={upsert} notify={notify}/>}
      {view==='library'&&<Library custom={custom} notify={notify}/>}
      {view==='universities'&&<ListPage title="الجامعات الجزائرية" items={[...UNIVERSITIES,...custom.universities]} icon={I.uni}/>}
      {view==='specialties'&&<ListPage title="التخصصات الجامعية" items={[...SPECIALTIES,...custom.specialties]} icon={I.spec}/>}
      {view==='help'&&<Help/>}
      {view==='account'&&<Account profile={profile} setProfile={setProfile} notify={notify}/>}
      {view==='admin'&&<Admin custom={custom} setCustom={setCustom} researches={researches} notify={notify}/>}
    </main>
    <footer>DZ RESEARCH v1.5.0 — منصة الذكاء الاصطناعي لإنجاز البحوث الجامعية الجزائرية · مباحث ومطالب فقط، بلا فصول · <a href="https://github.com/ommmaaar062-cyber/dz-research/releases/download/v1.4.0-android/dz-research.apk">تحميل تطبيق أندرويد</a></footer>
    {toast&&<div className="toast">{toast}</div>}
  </div>);
}
function Home({go,count}){
  const cards=[['new','إنشاء بحث جديد','اكتب موضوعك فقط ودع المنصة تقترح العنوان والإشكالية والخطة',I.plus],
    ['mine','بحوثي السابقة',`${count} بحث محفوظ على جهازك`,I.file],
    ['library','المكتبة العلمية','كتب ومقالات ومجلات ASJP ومراجع حقيقية',I.lib],
    ['universities','الجامعات الجزائرية','قائمة الجامعات والمراكز الجامعية',I.uni],
    ['specialties','التخصصات الجامعية','اقتصاد، حقوق، هندسة، طب وغيرها',I.spec],
    ['help','المساعدة','كيف تنجز بحثك خطوة بخطوة',I.help]];
  return(<section>
    <div className="hero"><Logo s={84}/><h1>DZ RESEARCH</h1>
      <p className="slogan">أنجز بحثك الجامعي باحترافية</p>
      <p>اكتب موضوع البحث فقط، وستقترح المنصة عنوانًا أكاديميًا وإشكالية وفرضيات وخطة مباحث ومطالب، ثم تولّد بحثًا منظمًا بمراجع حقيقية وتهميش أسفل الصفحات، قابلًا للتحرير والتصدير Word وPDF.</p>
      <button className="primary big" onClick={()=>go('new')}><Icon d={I.plus}/> إنشاء بحث جديد</button>
      <a className="primary big apk-btn" href="https://github.com/ommmaaar062-cyber/dz-research/releases/download/v1.4.0-android/dz-research.apk"><Icon d={I.down}/> تحميل تطبيق أندرويد</a></div>
    <div className="grid">{cards.map(([v,t,d,ic])=>(
      <button key={v} className="card" onClick={()=>go(v)}><span className="tile"><Icon d={ic} s={26}/></span><b>{t}</b><small>{d}</small></button>))}</div>
    <div className="notice">تنبيه أكاديمي: المحتوى المولّد مسودة منظمة للمراجعة والتطوير، والمراجع الحقيقية تُجلب من Crossref وOpenAlex مع شارة التحقق. لا تُخترع أرقام صفحات أبدًا.</div>
  </section>);
}
function Field({label,children}){return(<label className="field"><span>{label}</span>{children}</label>);}
function NewResearch({custom,profile,onDone,notify}){
  const [step,setStep]=useState(1);
  const [meta,setMeta]=useState({topic:'',university:profile.university||'',faculty:'',department:'',specialty:profile.specialty||'العلوم الاقتصادية',
    level:'السنة الثالثة ليسانس',module:'',language:'ar',student:profile.name||'',supervisor:'',year:'2026 / 2027',citationStyle:'traditional'});
  const [analysis,setAnalysis]=useState(null);
  const [type,setType]=useState('normal'); const [pages,setPages]=useState(10);
  const [refsLoading,setRefsLoading]=useState(false);
  const set=(k,v)=>setMeta(m=>({...m,[k]:v}));
  const analyze=async()=>{
    if(meta.topic.trim().length<8){notify('اكتب موضوع البحث أولًا');return;}
    const a=analyzeTopic(meta); setAnalysis(a); setStep(2);
    setRefsLoading(true);
    const live=await fetchReferences(meta.topic,8,meta.specialty);
    if(live.length) setAnalysis(prev=>prev?{...prev,references:selectReferences([...live,...prev.references],meta.specialty,meta.topic)}:prev);
    setRefsLoading(false);
  };
  const setA=(k,v)=>setAnalysis(a=>({...a,[k]:v}));
  const setPlan=plan=>setAnalysis(a=>({...a,plan}));
  const generate=()=>{
    const p=type==='detailed'?30:type==='normal'?10:pages;
    onDone(generateResearch(meta,analysis,analysis.plan,p));
  };
  if(step===1)return(<section className="panel"><h2>إنشاء بحث جديد</h2>
    <Field label="اكتب موضوع البحث الذي تريد إنجازه">
      <textarea rows={3} value={meta.topic} onChange={e=>set('topic',e.target.value)}
        placeholder="مثال: دور الذكاء الاصطناعي في تطوير التسويق الإلكتروني في الجزائر"/></Field>
    <div className="form-grid">
      <Field label="الجامعة"><input list="unis" value={meta.university} onChange={e=>set('university',e.target.value)} placeholder="اختر أو اكتب"/>
        <datalist id="unis">{[...UNIVERSITIES,...custom.universities].map(u=><option key={u} value={u}/>)}</datalist></Field>
      <Field label="الكلية"><input value={meta.faculty} onChange={e=>set('faculty',e.target.value)}/></Field>
      <Field label="القسم"><input value={meta.department} onChange={e=>set('department',e.target.value)}/></Field>
      <Field label="التخصص"><select value={meta.specialty} onChange={e=>set('specialty',e.target.value)}>
        {[...SPECIALTIES,...custom.specialties].map(s=><option key={s}>{s}</option>)}</select></Field>
      <Field label="المستوى الدراسي"><select value={meta.level} onChange={e=>set('level',e.target.value)}>
        {LEVELS.map(s=><option key={s}>{s}</option>)}</select></Field>
      <Field label="اسم المقياس"><input value={meta.module} onChange={e=>set('module',e.target.value)}/></Field>
      <Field label="لغة البحث"><select value={meta.language} onChange={e=>set('language',e.target.value)}>
        <option value="ar">العربية</option><option value="fr">الفرنسية</option><option value="en">الإنجليزية</option></select></Field>
      <Field label="طريقة التوثيق"><select value={meta.citationStyle} onChange={e=>set('citationStyle',e.target.value)}>
        {CITATION_STYLES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></Field>
    </div>
    <p className="muted">كل المعلومات اختيارية عدا الموضوع — يمكنك تجاوزها وإكمالها لاحقًا في صفحة الغلاف.</p>
    <button className="primary big" onClick={analyze}><Icon d={I.search}/> تحليل موضوع البحث</button></section>);
  return(<section className="panel"><h2>تحليل الموضوع — راجع وعدّل قبل الإنشاء</h2>
    <p className="muted">مقترحات محرك التحليل المحلي الذكي{profile.aiKey?' (مفتاح AI الخارجي محفوظ في حسابك)':''}. لن يبدأ إنشاء البحث الكامل إلا بعد موافقتك على الخطة.</p>
    <Field label="العنوان الأكاديمي المقترح"><input value={analysis.title} onChange={e=>setA('title',e.target.value)}/></Field>
    <Field label="مقدمة أولية (نصف صفحة، بلا أسئلة فرعية)"><textarea rows={4} value={analysis.introDraft} onChange={e=>setA('introDraft',e.target.value)}/></Field>
    <Field label="الإشكالية — سؤال واحد حول البحث"><textarea rows={2} value={analysis.problematique} onChange={e=>setA('problematique',e.target.value)}/></Field>
    <Field label="الفرضيات (سطر لكل فرضية)"><textarea rows={3} value={analysis.hypotheses.join('\n')} onChange={e=>setA('hypotheses',e.target.value.split('\n'))}/></Field>
    <div className="form-grid">
      <Field label="أهمية البحث"><textarea rows={3} value={analysis.importance} onChange={e=>setA('importance',e.target.value)}/></Field>
      <Field label="المنهج العلمي"><textarea rows={3} value={analysis.method} onChange={e=>setA('method',e.target.value)}/></Field>
    </div>
    <h3>خطة البحث — مباحث ومطالب فقط (بلا فصول)</h3>
    <PlanEditor plan={analysis.plan} setPlan={setPlan} topic={meta.topic}/>
    <h3>نوع البحث</h3>
    <div className="type-row">
      {[['normal','البحث العادي','حوالي 10 صفحات (نحو 3000 كلمة)'],['detailed','البحث المفصل','حوالي 30 صفحة (نحو 9000 كلمة)'],['custom','مخصص','اختر عدد الصفحات (نحو 300 كلمة/صفحة)']].map(([v,t,d])=>(
        <button key={v} className={'type-card'+(type===v?' active':'')} onClick={()=>setType(v)}><b>{t}</b><small>{d}</small></button>))}
    </div>
    {type==='custom'&&<Field label={`عدد الصفحات: ${pages}`}><input type="range" min="5" max="60" value={pages} onChange={e=>setPages(+e.target.value)}/></Field>}
    <h3>مراجع البحث ({analysis.references.length} من 7–8 — جزائرية وعربية أولًا، كل مرجع متحقق منه أكثر من 3 مرات، والأجنبي مترجم) {refsLoading&&'(جارٍ جلب مراجع حقيقية من Crossref وOpenAlex...)'}</h3>
    <RefList refs={analysis.references} style={meta.citationStyle}/>
    <div className="actions">
      <button onClick={()=>setStep(1)}>رجوع</button>
      <button onClick={analyze}><Icon d={I.refresh} s={18}/> إعادة توليد المقترحات</button>
      <button className="primary big" onClick={generate}><Icon d={I.check}/> أوافق على الخطة — أنشئ البحث</button>
    </div></section>);
}
function PlanEditor({plan,setPlan,topic}){
  const upd=(bi,fn)=>setPlan(plan.map((b,i)=>i===bi?fn({...b,matalib:[...b.matalib]}):b));
  return(<div className="plan">
    <div className="actions">
      <span>عدد المباحث: {plan.length}</span>
      <button disabled={plan.length>=6} onClick={()=>setPlan(proposePlan(topic,plan.length+1,plan[0]?.matalib.length||3))}>+ مبحث</button>
      <button disabled={plan.length<=1} onClick={()=>setPlan(plan.slice(0,-1))}>− مبحث</button>
      <button onClick={()=>setPlan(proposePlan(topic,plan.length,plan[0]?.matalib.length||3))}><Icon d={I.refresh} s={16}/> اقتراح تلقائي</button>
    </div>
    {plan.map((b,bi)=>(<div key={b.id} className="mabhath">
      <div className="row"><b>المبحث {ord(bi+1)}:</b>
        <input value={b.title} onChange={e=>upd(bi,x=>({...x,title:e.target.value}))}/>
        <button aria-label="أعلى" disabled={bi===0} onClick={()=>{const c=[...plan];[c[bi-1],c[bi]]=[c[bi],c[bi-1]];setPlan(c);}}>↑</button>
        <button aria-label="أسفل" disabled={bi===plan.length-1} onClick={()=>{const c=[...plan];[c[bi+1],c[bi]]=[c[bi],c[bi+1]];setPlan(c);}}>↓</button></div>
      {b.matalib.map((m,mi)=>(<div key={m.id} className="row matlab">
        <span>المطلب {ord(mi+1)}:</span>
        <input value={m.title} onChange={e=>upd(bi,x=>{x.matalib[mi]={...m,title:e.target.value};return x;})}/>
        <button onClick={()=>upd(bi,x=>{x.matalib[mi]={...m,furou:[...(m.furou||[]),{id:'f'+Date.now(),title:'فرع جديد',content:''}]};return x;})}>+ فرع</button>
        <button aria-label="حذف المطلب" disabled={b.matalib.length<=1} onClick={()=>upd(bi,x=>{x.matalib=x.matalib.filter((_,j)=>j!==mi);return x;})}><Icon d={I.trash} s={16}/></button>
        {(m.furou||[]).map((f,fi)=>(<div key={f.id} className="row far3"><span>الفرع {ord(fi+1)}:</span>
          <input value={f.title} onChange={e=>upd(bi,x=>{const fu=[...m.furou];fu[fi]={...f,title:e.target.value};x.matalib[mi]={...m,furou:fu};return x;})}/></div>))}
      </div>))}
      <button onClick={()=>upd(bi,x=>{x.matalib.push({id:'t'+Date.now(),title:'مطلب جديد',furou:[],content:''});return x;})}>+ إضافة مطلب</button>
    </div>))}
  </div>);
}
function RefBadges({r}){
  const v=r.checks?r:verifyReference(r);
  return(<>
    <span className={'badge '+(v.verified3?'ok':'warn')}>{v.verified3?`متحقق منه ×3 (${v.checksPassed}/4)`:'يحتاج مراجعة'}</span>
    <span className="badge">{ORIGIN_LABEL[v.origin]||''}</span>
  </>);
}
function RefList({refs,style,onRemove}){
  if(!refs?.length)return <p className="muted">لا مراجع بعد.</p>;
  return(<ul className="refs">{sortRefsAlphabetical(refs.map((r,i)=>({...verifyReference(r),_i:i}))).map((r)=>(<li key={r.id||r._i}>
    <RefBadges r={r}/>
    <span>{formatRef(r,style)}</span>
    {r.url&&<a href={r.url} target="_blank" rel="noreferrer">المصدر</a>}
    <small>{r.source||''}{r.relevance?` · صلة ${r.relevance}`:''} · فحوص: {r.checks.map(c=>(c.ok?'✓ ':'✗ ')+c.label).join('؛ ')}</small>
    {onRemove&&<button aria-label="حذف المرجع" onClick={()=>onRemove(r._i)}><Icon d={I.trash} s={15}/></button>}
  </li>))}</ul>);
}
function Mine({researches,setResearches,open,notify}){
  const importRef=useRef();
  const backup=()=>{const blob=new Blob([JSON.stringify(researches,null,2)],{type:'application/json'});
    if(window.DzAndroid&&window.DzAndroid.saveFile){const r=new FileReader();r.onload=()=>window.DzAndroid.saveFile('dz-research-backup.json',String(r.result).split(',')[1]);r.readAsDataURL(blob);return;} const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='dz-research-backup.json';a.click();};
  const restore=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const data=JSON.parse(t);
    if(Array.isArray(data)){setResearches(data);notify('تم استيراد النسخة الاحتياطية');}}catch(err){notify('ملف غير صالح');}});};
  return(<section className="panel"><h2>بحوثي السابقة</h2>
    <div className="actions"><button onClick={backup}><Icon d={I.down} s={17}/> نسخة احتياطية JSON</button>
      <button onClick={()=>importRef.current.click()}>استيراد نسخة</button>
      <input ref={importRef} type="file" accept=".json" hidden onChange={restore}/></div>
    {!researches.length&&<p className="muted">لا بحوث محفوظة بعد. أنشئ بحثك الأول من «بحث جديد».</p>}
    <div className="grid">{researches.map(r=>(<div key={r.id} className="card static">
      <b>{r.analysis.title}</b>
      <small>{r.meta.specialty} · {r.estimatedPages} صفحة تقريبًا · {r.wordCount} كلمة</small>
      <small>أُنشئ: {new Date(r.createdAt).toLocaleDateString('ar-DZ')} · آخر تعديل: {new Date(r.updatedAt).toLocaleDateString('ar-DZ')}</small>
      <div className="actions"><button className="primary" onClick={()=>open(r)}>فتح وتحرير</button>
        <button onClick={()=>exportDocx(r)}>Word</button><button onClick={()=>exportPdf(r)}>PDF</button>
        <button aria-label="حذف" onClick={()=>{if(confirm('حذف هذا البحث نهائيًا؟'))setResearches(researches.filter(x=>x.id!==r.id));}}><Icon d={I.trash} s={17}/></button></div>
    </div>))}</div></section>);
}
function Editor({r:initial,save,notify}){
  const [r,setR]=useState(()=>({...initial,footnotes:(initial.footnotes||[]).map((f,i)=>({id:'fn-old-'+i,...f}))}));
  const [fmt,setFmt]=useState({font:'Traditional Arabic',spacing:1.5});
  const [refQuery,setRefQuery]=useState(initial.meta.topic);
  const [found,setFound]=useState([]); const [searching,setSearching]=useState(false);
  useEffect(()=>{const t=setTimeout(()=>save(r),800);return ()=>clearTimeout(t);},[r]);
  const setMeta=(k,v)=>setR(x=>({...x,meta:{...x.meta,[k]:v}}));
  const setMatlab=(bi,mi,content)=>setR(x=>{const plan=x.plan.map((b,i)=>i!==bi?b:{...b,matalib:b.matalib.map((m,j)=>j!==mi?m:{...m,content})});return {...x,plan};});
  const tool=(bi,mi,kind)=>{const cur=r.plan[bi].matalib[mi].content;
    const next=kind==='rephrase'?rephraseLocal(cur):kind==='expand'?cur+'\n\n'+rephraseLocal('وتأسيسًا على ما سبق، يتبين أن هذه النقطة تحتاج إلى مزيد من التحليل الميداني في السياق الجزائري، مع ربطها بالدراسات السابقة والمراجع العلمية الموثقة.')
      :cur.split('\n\n')[0];
    setMatlab(bi,mi,next);notify('تم — راجع النص وحرّره بأسلوبك');};
  const [preview,setPreview]=useState(false);
  const addFootnote=(anchor,label)=>{const text=prompt('نص الهامش (مرجع أو شرح) — سيظهر أسفل صفحة: '+label);
    if(text)setR(x=>({...x,footnotes:[...(x.footnotes||[]),{id:'fn'+Date.now(),text,anchor}]}));};
  const fnNumbered=numberedFootnotes(r);
  const fnPageInfo=useMemo(()=>{const map={};paginateResearch(r).forEach((pg,pi)=>(pg.footnotes||[]).forEach(f=>{map[f.id]={page:pi+1,n:f.pageN};}));return map;},[r]);
  const searchRefs=async()=>{setSearching(true);setFound(await fetchReferences(refQuery,10));setSearching(false);};
  return(<section className="panel editor"><h2>محرر البحث</h2>
    <p className="muted">{r.wordCount} كلمة · حوالي {r.estimatedPages} صفحة · حفظ تلقائي على جهازك</p>
    <h3>صفحة الغلاف</h3>
    <div className="form-grid">
      {[['university','الجامعة'],['faculty','الكلية'],['department','القسم'],['module','المقياس'],['student','إعداد الطالب'],['supervisor','إشراف الأستاذ'],['year','السنة الجامعية']].map(([k,l])=>(
        <Field key={k} label={l}><input value={r.meta[k]||''} onChange={e=>setMeta(k,e.target.value)}/></Field>))}
      <Field label="شعار الجامعة"><input type="file" accept="image/*" onChange={e=>{const f=e.target.files[0];if(!f)return;
        const rd=new FileReader();rd.onload=()=>setMeta('logo',rd.result);rd.readAsDataURL(f);}}/></Field>
    </div>
    {r.meta.logo&&<img className="cover-logo" src={r.meta.logo} alt="شعار الجامعة"/>}
    <Field label="عنوان البحث"><input value={r.analysis.title} onChange={e=>setR(x=>({...x,analysis:{...x.analysis,title:e.target.value}}))}/></Field>
    <h3>المقدمة</h3>
    <textarea rows={10} value={r.intro} onChange={e=>setR(x=>({...x,intro:e.target.value}))}/>
    <p className="muted">المقدمة نصف صفحة في صفحة وحدها، بلا أسئلة فرعية وبلا تهميش، مع إشكالية سؤال واحد حول البحث. خطة البحث في صفحة وحدها بعدها، وكل مطلب يبدأ في صفحة جديدة، والتهميش في جميع صفحات المطالب.</p>
    {r.plan.map((b,bi)=>(<div key={b.id}><h3>المبحث {ord(bi+1)}: {b.title}</h3>
      {b.matalib.map((m,mi)=>(<div key={m.id} className="matlab-edit">
        <h4>المطلب {ord(mi+1)}: {m.title}</h4>
        <textarea rows={7} value={m.content} onChange={e=>setMatlab(bi,mi,e.target.value)}/>
        <div className="actions">
          <button onClick={()=>tool(bi,mi,'rephrase')}>إعادة صياغة</button>
          <button onClick={()=>tool(bi,mi,'expand')}>توسيع</button>
          <button onClick={()=>tool(bi,mi,'shorten')}>اختصار</button>
          <button onClick={()=>setMatlab(bi,mi,m.content+'\n\n| العنصر | القيمة |\n|---|---|\n| مثال | ... |')}>+ جدول</button>
          <button onClick={()=>setMatlab(bi,mi,m.content+'\n\n«اقتباس موثق» (المؤلف، السنة).')}>+ اقتباس</button>
          <button onClick={()=>addFootnote('matlab:'+m.id+':0','المطلب '+ord(mi+1))}>+ هامش أسفل الصفحة</button>
        </div>
        {(m.furou||[]).map((f,fi)=>(<div key={f.id}><h5>الفرع {ord(fi+1)}: {f.title}</h5>
          <textarea rows={4} value={f.content} onChange={e=>setR(x=>{const plan=x.plan.map((bb,i)=>i!==bi?bb:{...bb,matalib:bb.matalib.map((mm,j)=>j!==mi?mm:{...mm,furou:mm.furou.map((ff,k)=>k!==fi?ff:{...ff,content:e.target.value})})});return {...x,plan};})}/></div>))}
      </div>))}
    </div>))}
    <h3>الخاتمة</h3>
    <textarea rows={8} value={r.conclusion} onChange={e=>setR(x=>({...x,conclusion:e.target.value}))}/>
    <div className="actions"><button onClick={()=>addFootnote('conclusion:0','الخاتمة')}>+ هامش أسفل صفحة الخاتمة</button></div>
    <h3>التهميش أسفل كل صفحة ({fnNumbered.length})</h3>
    <p className="muted">مثل جامعات الجزائر: المقدمة بدون تهميش، والتهميش في جميع صفحات المطالب واستمرارها — كل هامش مربوط بفقرة، رقمه مرتفع في النص ونصه أسفل الصفحة نفسها، وترقيمه يتجدد كل صفحة (1، 2، 3) في المعاينة وPDF وWord، من مراجع البحث 7–8 الحقيقية.</p>
    {fnNumbered.map(f=>(<div key={f.id} className="row"><span>{fnPageInfo[f.id]?`صفحة ${fnPageInfo[f.id].page} · رقم ${fnPageInfo[f.id].n}`:''}</span>
      <input value={f.text} onChange={e=>setR(x=>({...x,footnotes:x.footnotes.map(ff=>(ff.id||'')===f.id?{...ff,text:e.target.value}:ff)}))}/>
      <button aria-label="حذف هامش" onClick={()=>setR(x=>({...x,footnotes:x.footnotes.filter(ff=>(ff.id||'')!==f.id)}))}><Icon d={I.trash} s={15}/></button></div>))}
    {!fnNumbered.length&&<p className="muted">لا هوامش بعد — أضف هامشًا من أزرار «+ هامش أسفل الصفحة» عند كل مطلب.</p>}
    <h3>المراجع والمصادر ({r.references.length} من 7–8)</h3>
    <RefList refs={r.references} style={r.meta.citationStyle}
      onRemove={i=>setR(x=>({...x,references:x.references.filter((_,j)=>j!==i)}))}/>
    <div className="row"><input value={refQuery} onChange={e=>setRefQuery(e.target.value)} placeholder="ابحث عن مراجع حقيقية..."/>
      <button onClick={searchRefs} disabled={searching}><Icon d={I.search} s={17}/> {searching?'جارٍ البحث...':'بحث Crossref/OpenAlex'}</button></div>
    {found.length>0&&<ul className="refs">{found.map((f,i)=>(<li key={i}>
      <RefBadges r={f}/>
      <span>{formatRef(f,r.meta.citationStyle)}</span>
      <button onClick={()=>{if(r.references.length>=8){notify('مراجع البحث 7–8 كحد أقصى — احذف مرجعًا أولًا');return;} setR(x=>({...x,references:[...x.references,f]}));notify('أُضيف المرجع');}}>إضافة</button></li>))}</ul>}
    <h3>التصدير والتنسيق</h3>
    <div className="form-grid">
      <Field label="الخط"><select value={fmt.font} onChange={e=>setFmt({...fmt,font:e.target.value})}>
        <option>Traditional Arabic</option><option>Arial</option><option>Times New Roman</option></select></Field>
      <Field label="تباعد الأسطر"><select value={fmt.spacing} onChange={e=>setFmt({...fmt,spacing:+e.target.value})}>
        <option value="1">1</option><option value="1.5">1.5</option><option value="2">2</option></select></Field>
    </div>
    <p className="muted">A4 · نص 14 · عناوين 16 · تهميش 10 أسفل كل صفحة برقم مرتفع في النص وترقيم يتجدد كل صفحة (1، 2، 3) · مقدمة وحدها بلا تهميش · خطة وحدها · كل مطلب في صفحة · هوامش 2.5 سم · في المعاينة وWord وPDF.</p>
    <div className="actions">
      <button className="primary big" onClick={()=>exportDocx(r,fmt)}><Icon d={I.down}/> تصدير Word DOCX</button>
      <button className="primary big" onClick={()=>exportPdf(r,fmt)}><Icon d={I.down}/> تصدير PDF</button>
      <button onClick={()=>setPreview(!preview)}>{preview?'إخفاء معاينة الصفحات':'معاينة الصفحات والتهميش'}</button>
      <button onClick={()=>{setPreview(true);setTimeout(()=>window.print(),350);}}>طباعة</button>
    </div>
    {preview&&<PagesPreview r={r}/>}
  </section>);
}
function PagesPreview({r}){
  const pages=useMemo(()=>paginateResearch(r),[r]);
  return(<div className="pages-preview">{pages.map((pg,pi)=>(
    <div key={pi} className="a4-page">
      {pg.cover?(<div className="a4-cover">{pg.cover.map((l,i)=>(<p key={i} className={i===5?'a4-title':''}>{l||'\u00a0'}</p>))}</div>)
      :(<>
        <div className="a4-body">{pg.lines.map((l,i)=>(
          <div key={i} className={'a4-line'+(l.bold?' bold':'')} style={{fontSize:(l.size/32*14)+'pt'}}>
            {l.text}{l.fnRefs&&l.fnRefs.length>0&&<sup className="fn-ref">{l.fnRefs.join('،')}</sup>}
          </div>))}</div>
        {pg.footnoteLines&&pg.footnoteLines.length>0&&(
          <div className="a4-footnotes">{pg.footnoteLines.map((fl,i)=>(<div key={i}>{fl.text}</div>))}</div>)}
      </>)}
      <div className="a4-pagenum">{pi+1}</div>
    </div>))}</div>);
}
function Library({custom,notify}){
  const [q,setQ]=useState('');const [type,setType]=useState('الكل');const [results,setResults]=useState([]);const [loading,setLoading]=useState(false);
  const search=async()=>{if(!q.trim())return;setLoading(true);
    const refs=await fetchReferences(q,15);
    setResults(type==='الكل'?refs:refs.filter(r=>r.type===type));setLoading(false);
    if(!refs.length)notify('لا نتائج — جرّب كلمات أخرى أو تحقق من الإنترنت');};
  return(<section className="panel"><h2>المكتبة العلمية</h2>
    <p className="muted">بحث حي في Crossref وOpenAlex (كتب ومقالات)، ومجلات جزائرية محكمة على ASJP. احترامًا لحقوق النشر نربط للمصادر ولا نعيد نشرها.</p>
    <div className="row"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="المؤلف، العنوان، الموضوع، التخصص..."
      onKeyDown={e=>e.key==='Enter'&&search()}/>
      <select value={type} onChange={e=>setType(e.target.value)}><option>الكل</option><option>مقال</option><option>مرجع</option></select>
      <button className="primary" onClick={search} disabled={loading}><Icon d={I.search} s={17}/> {loading?'جارٍ البحث...':'بحث'}</button></div>
    <RefList refs={results} style="traditional"/>
    <h3>مجلات علمية جزائرية — ASJP</h3>
    <div className="grid">{ASJP_JOURNALS.map(j=>(<a key={j.url} className="card" href={j.url} target="_blank" rel="noreferrer">
      <span className="tile"><Icon d={I.book} s={24}/></span><b>{j.name}</b><small>{j.field}</small></a>))}</div>
    <h3>مذكرات وأطروحات جزائرية</h3>
    <div className="actions">
      <a className="btn" target="_blank" rel="noreferrer" href={`https://www.google.com/search?q=${encodeURIComponent('مذكرة ماستر pdf site:dz '+(q||''))}`}>مذكرات ماستر PDF</a>
      <a className="btn" target="_blank" rel="noreferrer" href={`https://www.google.com/search?q=${encodeURIComponent('أطروحة دكتوراه pdf site:dz '+(q||''))}`}>أطروحات دكتوراه PDF</a>
      <a className="btn" target="_blank" rel="noreferrer" href={`https://scholar.google.com/scholar?q=${encodeURIComponent(q)}`}>Google Scholar</a>
    </div>
    {custom.library.length>0&&<><h3>إضافات الإدارة</h3><RefList refs={custom.library} style="traditional"/></>}
  </section>);
}
function ListPage({title,items,icon}){
  const [q,setQ]=useState('');
  const filtered=items.filter(i=>i.includes(q));
  return(<section className="panel"><h2>{title} ({filtered.length})</h2>
    <div className="row"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="ابحث..."/></div>
    <div className="grid">{filtered.map(i=>(<div key={i} className="card static"><span className="tile"><Icon d={icon} s={24}/></span><b>{i}</b></div>))}</div>
    <p className="muted">قائمة قابلة للتحديث من لوحة الإدارة. لا يُعرض أي اسم على أنه معتمد رسميًا دون تحقق.</p></section>);
}
function Help(){return(<section className="panel"><h2>المساعدة</h2>
  <ol className="help">
    <li><b>اكتب موضوع البحث</b> في «بحث جديد» مع جامعتك وتخصصك (اختياري).</li>
    <li><b>راجع التحليل</b>: العنوان، الإشكالية، الفرضيات، وخطة المباحث والمطالب — عدّل كل شيء قبل الموافقة. لا فصول أبدًا.</li>
    <li><b>اختر نوع البحث</b>: عادي 10 صفحات، مفصل 30 صفحة، أو عدد مخصص.</li>
    <li><b>حرّر بحثك</b>: فقرات، جداول، اقتباسات، ومراجع حقيقية من Crossref وOpenAlex.</li>
    <li><b>التنسيق مثل جامعات الجزائر</b>: المقدمة نصف صفحة في صفحة وحدها، بلا أسئلة فرعية وبلا تهميش، مع إشكالية سؤال واحد حول البحث؛ خطة البحث في صفحة وحدها، كل مطلب في صفحة وحدها، والتهميش في جميع صفحات المطالب أسفل كل صفحة بترقيم يتجدد كل صفحة (1، 2، 3) ورقم مرتفع في النص، من 7–8 مراجع حقيقية.</li>
    <li><b>صدّر</b> Word DOCX قابلًا للتحرير أو PDF جاهزًا للطباعة بتنسيق جامعي.</li>
  </ol>
  <h3>نظام التهميش والتوثيق الأكاديمي</h3>
  <ul className="help">
    <li>حواشٍ سفلية (Footnotes) بالطريقة التقليدية المعتمدة في البحوث الجامعية الجزائرية: رقم تسلسلي مرتفع بجانب كل معلومة مقتبسة أو مستندة إلى مصدر، وبيانات المرجع أسفل الصفحة نفسها بعد خط فاصل، لا في نهاية البحث فقط.</li>
    <li>الكتاب: المؤلف، عنوان الكتاب، دار النشر، مكان النشر، سنة النشر، رقم الصفحة. المقال العلمي: الباحث، عنوان المقال، اسم المجلة، المجلد، العدد، السنة، الصفحة. الموقع الإلكتروني: الكاتب إن وجد، عنوان المقال، اسم الموقع، الرابط، تاريخ الاطلاع.</li>
    <li>عند تكرار المرجع: «المرجع نفسه» عند التكرار المباشر و«المرجع السابق» عند العودة إليه. الترقيم تلقائي ويتجدد كل صفحة (1، 2، 3)، وكل هامش يظهر أسفل صفحة الاستشهاد — في المعاينة وPDF وWord فعليًا، لا مجرد أرقام إحالة.</li>
    <li>ممنوع اختلاق المراجع أو أرقام الصفحات أو الروابط: مصادر حقيقية قابلة للتحقق فقط، ورقم الصفحة يُذكر فقط إن تحقق من المصدر وإلا حُذف وعُلّم المرجع «يحتاج مراجعة».</li>
    <li>مراجع البحث 7–8 مراجع حقيقية فقط، وقائمة مراجع نهائية مرتبة أبجديًا في آخر البحث، دون الاكتفاء بها عن الحواشي السفلية.</li>
  </ul>
  <div className="notice">الجودة الأكاديمية: لا مراجع مخترعة، لا أرقام صفحات مخترعة، لا حشو بالتكرار. راجع بحثك دائمًا مع أستاذك قبل التسليم، واعتبر المحتوى المولّد مسودة للانطلاق لا بديلًا عن عملك العلمي.</div>
</section>);}
function Account({profile,setProfile,notify}){
  const set=(k,v)=>setProfile(p=>({...p,[k]:v}));
  return(<section className="panel"><h2>الحساب الشخصي</h2>
    <p className="muted">ملف محلي على جهازك — بحوثك محفوظة محليًا مع نسخة احتياطية JSON من «بحوثي السابقة». لا ندّعي مزامنة سحابية غير موجودة.</p>
    <div className="form-grid">
      <Field label="الاسم الكامل"><input value={profile.name} onChange={e=>set('name',e.target.value)}/></Field>
      <Field label="البريد الإلكتروني (اختياري)"><input type="email" value={profile.email} onChange={e=>set('email',e.target.value)}/></Field>
      <Field label="الجامعة"><input list="unis2" value={profile.university} onChange={e=>set('university',e.target.value)}/>
        <datalist id="unis2">{UNIVERSITIES.map(u=><option key={u} value={u}/>)}</datalist></Field>
      <Field label="التخصص"><select value={profile.specialty} onChange={e=>set('specialty',e.target.value)}>
        <option value="">—</option>{SPECIALTIES.map(s=><option key={s}>{s}</option>)}</select></Field>
      <Field label="مفتاح AI خارجي (اختياري)"><input type="password" value={profile.aiKey} onChange={e=>set('aiKey',e.target.value)} placeholder="يبقى على جهازك فقط"/></Field>
    </div>
    <button className="primary" onClick={()=>notify('حُفظ ملفك')}>حفظ</button></section>);
}
function Admin({custom,setCustom,researches,notify}){
  const [uni,setUni]=useState('');const [spec,setSpec]=useState('');
  return(<section className="panel"><h2>لوحة تحكم الإدارة</h2>
    <div className="grid">
      <div className="card static"><b>{researches.length}</b><small>بحث محفوظ على هذا الجهاز</small></div>
      <div className="card static"><b>{UNIVERSITIES.length+custom.universities.length}</b><small>جامعة ومركز جامعي</small></div>
      <div className="card static"><b>{SPECIALTIES.length+custom.specialties.length}</b><small>تخصص</small></div>
    </div>
    <h3>إضافة جامعة / كلية</h3>
    <div className="row"><input value={uni} onChange={e=>setUni(e.target.value)} placeholder="اسم الجامعة أو الكلية"/>
      <button className="primary" onClick={()=>{if(uni.trim()){setCustom(c=>({...c,universities:[...c.universities,uni.trim()]}));setUni('');notify('أُضيفت');}}}>إضافة</button></div>
    <h3>إضافة تخصص</h3>
    <div className="row"><input value={spec} onChange={e=>setSpec(e.target.value)} placeholder="اسم التخصص"/>
      <button className="primary" onClick={()=>{if(spec.trim()){setCustom(c=>({...c,specialties:[...c.specialties,spec.trim()]}));setSpec('');notify('أُضيف');}}}>إضافة</button></div>
    <p className="muted">إدارة محلية على هذا الجهاز: الجامعات، التخصصات، ومراقبة جودة المراجع عبر شارات التحقق في كل بحث.</p>
  </section>);
}
