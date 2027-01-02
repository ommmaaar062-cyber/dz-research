import React,{useState,useEffect,useMemo,useRef} from 'react';
import {UNIVERSITIES,SPECIALTIES,LEVELS,CITATION_STYLES,ASJP_JOURNALS,FACULTIES,facultiesOf,departmentsOf,ARABIC_BOOKS} from './data.js';
import {SOURCE_TYPES,buildCitation,auditCitations,findDuplicates,missingFields,verificationDegree,extractGuideRules,isFootnoteSystem,orderBibliography} from './citation.js';
import {analyzeTopic,proposePlan,adjustPlan,applyCaseStudy,generateResearch,fetchReferences,formatRef,sortRefsAlphabetical,selectReferences,countWords,rephraseLocal,verifyReference,ORIGIN_LABEL} from './engine.js';
import {exportDocx,exportPdf,openPdf,exportPptx,ord,paginateResearch,numberedFootnotes} from './export.js';
import {DOC_TYPES,thesisStructure,similarityReport,translateText,parseTableData,chartBars,markdownTable,
 analyzeSurvey,parseSurveyCsv,surveySummaryText,encodeShare,decodeShare,UNIVERSITY_PRESETS,THEMES,
 summarizeText,extractPdfText,defenseQuestions,comparePlan,PLAN_TEMPLATES,asjpSearchLinks,proofreadLocal,proofreadApi,
 statsOf,cloudPosts,cloudPublishPost,cloudSaveResearch,cloudLoadResearches,deviceId} from './features.js';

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
 file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h6',
 globe:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z',
 phone:'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM12 18h.01',
 back:'M19 12H5M12 19l-7-7 7-7',
 up:'M12 19V5M5 12l7-7 7 7',
 downArrow:'M12 5v14M19 12l-7 7-7-7',
 minus:'M5 12h14',
 layers:'M12 2l9 5-9 5-9-5zM3 12l9 5 9-5M3 17l9 5 9-5',
 list:'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
 branch:'M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9',
 table:'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18M3 15h18M9 3v18M15 3v18',
 quote:'M10 11H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v7a4 4 0 0 1-4 4M20 11h-4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v7a4 4 0 0 1-4 4',
 footnote:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5M16 17h.01',
 wand:'M15 4V2M15 10V8M11.5 6.5h-2M20.5 6.5h-2M17.8 3.7l1.4-1.4M17.8 9.3l1.4 1.4M13 13L4.5 21.5a2.1 2.1 0 0 1-3-3L10 10z',
 expand:'M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M16 21h3a2 2 0 0 0 2-2v-3M8 21H5a2 2 0 0 1-2-2v-3',
 shrink:'M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5',
 eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
 printer:'M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z',
 upload:'M12 16V4M6 10l6-6 6 6M4 20h16',
 folder:'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
 external:'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3',
 shieldCheck:'M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6zM9 12l2 2 4-4',
 alert:'M12 3L2 21h20zM12 10v5M12 18h.01',
 flag:'M5 22V3M5 4h13l-2.5 4L18 12H5',
 languages:'M4 5h9M8.5 3v2c0 4-2.5 7.5-5.5 9.5M5.5 8.5c1.5 2.8 4 5 7 6M13 21l4.5-10L22 21M14.8 17h5.4',
 info:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-5M12 8h.01',
 save:'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2zM17 21v-8H7v8M7 3v5h8',
 sliders:'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4',
 database:'M12 8c4.97 0 9-1.34 9-3s-4.03-3-9-3-9 1.34-9 3 4.03 3 9 3zM3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3',
 award:'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14L7 22l5-3 5 3-1.5-8',
 target:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
 bookmark:'M6 3h12v18l-6-4-6 4z',
 clipboard:'M8 2h8v4H8zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h4',
 sparkles:'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z',
 chart:'M3 3v18h18M8 17V9M13 17V5M18 17v-7',
 presentation:'M3 4h18v11H3zM12 15v3M8 21l4-3 4 3M8 11l3-3 2 2 3-4',
 mic:'M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3zM19 10v1a7 7 0 0 1-14 0v-1M12 18v4',
 share:'M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13',
 users:'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
 cloud:'M18 10h-1.3A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z',
 palette:'M12 22a10 10 0 1 1 10-10c0 2.5-2 3.5-4 3.5h-2a2.5 2.5 0 0 0-1.8 4c.6.7.3 2.5-2.2 2.5zM7.5 10.5h.01M12 7.5h.01M16.5 10.5h.01',
 graduation:'M12 4L1 9l11 5 9-4.1V15M5 11.5V16c0 1.7 3.1 3 7 3s7-1.3 7-3v-4.5',
 scale:'M12 3v18M5 21h14M12 6l-5 0M12 6l5 0M7 6l-2.5 6a3.5 3.5 0 0 0 5 0zM17 6l-2.5 6a3.5 3.5 0 0 0 5 0z'
};
const Icon=({d,s=22})=>(<svg className="ic" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>);
/* Professional unified icon tiles: square, gradient, consistent stroke set */
const TONES=['navy','gold','teal','plum','rust','slate'];
const IconTile=({d,tone='navy',size='md'})=>(
  <span className={`tile tile-${size} tone-${tone}`} aria-hidden="true"><Icon d={d} s={size==='lg'?30:size==='sm'?17:24}/></span>);
const SectionTitle=({icon,tone='navy',children,level=2})=>{
  const Tag=level===3?'h3':'h2';
  return(<Tag className="section-title"><IconTile d={icon} tone={tone} size="sm"/><span>{children}</span></Tag>);};
const Logo=({s=44})=>(<svg width={s} height={s} viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="14" fill="#14532d"/><path d="M18 14h14a14 14 0 0 1 0 28H18z" fill="none" stroke="#fff" strokeWidth="5"/><path d="M36 42l12 12" stroke="#bbf7d0" strokeWidth="6" strokeLinecap="round"/><circle cx="34" cy="30" r="10" fill="none" stroke="#bbf7d0" strokeWidth="4"/></svg>);

const FB_URL='https://www.facebook.com/profile.php?id=61582188165362';
const FbIcon=({s=22})=>(<svg className="ic" width={s} height={s} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.5V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1V11H7.5v3h2.7v7z"/></svg>);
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
  const [justDone,setJustDone]=useState(false);
  const [toast,setToast]=useState('');
  const [fbUnlocked,setFbUnlocked]=useState(()=>load('dzr_fb_gate_v1',false));
  const [fbOpened,setFbOpened]=useState(false);
  const [themeId,setThemeId]=useState(()=>{const t=load('dzr_theme','deepgreen');return t==='plum'?'deepgreen':t;});
  useEffect(()=>{const t=THEMES.find(x=>x.id===themeId)||THEMES[0];
    document.documentElement.style.setProperty('--accent',t.accent);
    document.documentElement.style.setProperty('--gold',t.gold);save('dzr_theme',themeId);},[themeId]);
  useEffect(()=>{const m=location.hash.match(/share=([A-Za-z0-9_-]+)/);
    if(m){try{const r=decodeShare(m[1]);if(r&&r.analysis){upsert(r);setView('editor');notify('فُتح بحث مشترك عبر الرابط');}}catch(e){notify('رابط مشاركة غير صالح');}}},[]);
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';save('dzr_dark',dark);},[dark]);
  useEffect(()=>{save('dzr_lang',lang);document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';},[lang]);
  useEffect(()=>save('dzr_researches',researches),[researches]);
  useEffect(()=>save('dzr_profile',profile),[profile]);
  useEffect(()=>save('dzr_custom',custom),[custom]);
  const notify=m=>{setToast(m);setTimeout(()=>setToast(''),3500);};
  const upsert=r=>{r.updatedAt=new Date().toISOString();r.wordCount=countWords(r);r.estimatedPages=Math.max(1,Math.round(r.wordCount/300));
    setResearches(prev=>{const i=prev.findIndex(x=>x.id===r.id); if(i>=0){const c=[...prev];c[i]=r;return c;} return [r,...prev];}); setCurrent({...r});};
  const bottomNav=[['home','الرئيسية',I.home],['new','إنشاء بحث',I.plus],['mine','بحوثي',I.folder],['tools','الأدوات',I.wand]];
  const moreNav=[['library','المكتبة العلمية',I.lib,'plum'],['universities','الجامعات الجزائرية',I.uni,'navy'],
    ['specialties','التخصصات',I.spec,'rust'],['citation','التهميش والتوثيق',I.footnote,'plum'],
    ['posts','منشورات الطلبة',I.users,'teal'],['stats','إحصائياتي',I.chart,'navy'],
    ['help','المساعدة',I.help,'teal'],['account','حسابي',I.user,'slate'],['admin','الإدارة',I.admin,'plum']];
  if(!fbUnlocked)return(<div className="app fb-gate-app">
    <main><section className="hero fb-gate">
      <Logo s={84}/><h1>DZ RESEARCH</h1>
      <p className="slogan">تابعنا على فيسبوك باش تدخل</p>
      <p>باش تستعمل تطبيق البحوث، تابع حساب عمر قويدري على فيسبوك أولاً، ثم ارجع هنا واضغط زر الدخول.</p>
      <div className="fb-gate-actions">
        <a className="btn fb-btn fb-gate-follow" href={FB_URL} target="_blank" rel="noreferrer" onClick={()=>setFbOpened(true)}><FbIcon s={22}/> تابعنا على فيسبوك</a>
        <button className="primary big fb-gate-enter" disabled={!fbOpened} onClick={()=>{save('dzr_fb_gate_v1',true);setFbUnlocked(true);}}><Icon d={I.check}/> راني تابعته، دخّلني</button>
      </div>
      {!fbOpened&&<p className="fb-gate-hint">اضغط أولاً على زر المتابعة، وبعدها يتفعّل زر الدخول.</p>}
      <p className="fb-gate-note">ملاحظة بصراحة: التطبيق ما يقدرش يتحقق تقنيًا من المتابعة داخل فيسبوك؛ الدخول يعتمد على تأكيدك، ويتحفظ في هذا الجهاز باش ما يعاودش يطلبها كل مرة.</p>
    </section></main>
    <footer>DZ RESEARCH v2.5.0 — منصة الذكاء الاصطناعي لإنجاز البحوث الجامعية الجزائرية · تم إنجازه من عمر قويدري</footer>
  </div>);
  return(<div className="app">
    <header className="topbar">
      <button className="brand" onClick={()=>setView('home')}><Logo s={40}/><span><b>DZ RESEARCH</b><small>أنجز بحثك الجامعي باحترافية</small></span></button>
      <div className="top-actions">
        <div className="lang-pill" role="group" aria-label="اللغة">
          {[['ar','العربية'],['fr','Français'],['en','English']].map(([v,l])=>(
            <button key={v} className={lang===v?'active':''} onClick={()=>setLang(v)}>{l}</button>))}
        </div>
        <button className="icon-btn" aria-label="الوضع الليلي" onClick={()=>setDark(!dark)}><Icon d={dark?I.sun:I.moon}/></button>
      </div>
    </header>
    <nav className="bottomnav" aria-label="التنقل الرئيسي">{bottomNav.map(([v,l,ic])=>(
      <button key={v} className={view===v||(v==='mine'&&view==='editor')?'active':''} onClick={()=>setView(v)}><Icon d={ic} s={24}/><span>{l}</span></button>))}</nav>
    <main>
      {view==='home'&&<Home go={setView} count={researches.length}/>}
      {view==='new'&&<NewResearch custom={custom} profile={profile} onDone={r=>{upsert(r);setJustDone(true);setView('editor');notify('تم إنجاز البحث — ادخل إلى ملف PDF أو حرّره');}} notify={notify}/>}
      {view==='mine'&&<Mine researches={researches} setResearches={setResearches} open={r=>{setCurrent(r);setJustDone(false);setView('editor');}} notify={notify}/>}
      {view==='editor'&&current&&<Editor r={current} save={upsert} notify={notify} justDone={justDone}/>}
      {view==='library'&&<Library custom={custom} notify={notify}/>}
      {view==='universities'&&<Universities custom={custom} notify={notify}/>}
      {view==='specialties'&&<ListPage title="التخصصات الجامعية" items={[...SPECIALTIES,...custom.specialties]} icon={I.spec}/>}
      {view==='citation'&&<CitationStudio researches={researches} notify={notify}/>}
      {view==='tools'&&<Tools researches={researches} open={r=>{setCurrent(r);setJustDone(false);setView('editor');}} notify={notify} themeId={themeId} setThemeId={setThemeId} dark={dark} setDark={setDark} go={setView} moreNav={moreNav}/>}
      {view==='posts'&&<Posts profile={profile} notify={notify}/>}
      {view==='stats'&&<Stats researches={researches}/>}
      {view==='help'&&<Help/>}
      {view==='account'&&<Account profile={profile} setProfile={setProfile} notify={notify}/>}
      {view==='admin'&&<Admin custom={custom} setCustom={setCustom} researches={researches} notify={notify}/>}
    </main>
    <footer>DZ RESEARCH v2.5.0 — منصة الذكاء الاصطناعي لإنجاز البحوث الجامعية الجزائرية · مباحث ومطالب فقط، بلا فصول · <a href="https://github.com/ommmaaar062-cyber/dz-research/releases/download/v1.5.0-android/dz-research.apk"><Icon d={I.phone} s={15}/> تحميل تطبيق أندرويد</a> · <a href={FB_URL} target="_blank" rel="noreferrer"><FbIcon s={15}/> تابعنا على فيسبوك</a></footer>
    {toast&&<div className="toast"><Icon d={I.check} s={18}/>{toast}</div>}
  </div>);
}
function Home({go,count}){
  const cards=[['new','إنشاء بحث','عنوان البحث فقط، والباقي علينا',I.plus,'gold'],
    ['mine','بحوثي',`${count} بحث محفوظ — افتحه PDF أو عدّله في Word`,I.folder,'teal'],
    ['tools','الأدوات','كل الأقسام: مكتبة، جامعات، تهميش، منشورات وأكثر',I.wand,'navy'],
    ['citation','التهميش والتوثيق','APA والتقليدي الجزائري وكل الأنظمة',I.footnote,'plum']];
  return(<section>
    <div className="hero"><Logo s={84}/><h1>DZ RESEARCH</h1>
      <p className="slogan">أنجز بحثك الجامعي باحترافية</p>
      <p>اكتب عنوان البحث فقط، ثم ادخل مباشرة إلى PDF أو عدّل بحثك في Word.</p>
      <button className="primary big hero-cta" onClick={()=>go('new')}><Icon d={I.plus}/> إنشاء بحث</button>
      <div className="hero-links">
        <a className="btn apk-btn" href="https://github.com/ommmaaar062-cyber/dz-research/releases/download/v1.5.0-android/dz-research.apk"><Icon d={I.phone} s={17}/> تطبيق أندرويد</a>
        <a className="btn fb-btn" href={FB_URL} target="_blank" rel="noreferrer"><FbIcon s={17}/> تابعنا على فيسبوك</a>
      </div>
      <div className="hero-chips">
        <span><Icon d={I.layers} s={17}/> مباحث ومطالب بلا فصول</span>
        <span><Icon d={I.footnote} s={17}/> تهميش أسفل كل صفحة</span>
        <span><Icon d={I.shieldCheck} s={17}/> مراجع متحقق منها أكثر من 3 مرات</span>
        <span><Icon d={I.file} s={17}/> دخول مباشر إلى PDF وتعديل في Word</span>
      </div></div>
    <div className="grid">{cards.map(([v,t,d,ic,tone])=>(
      <button key={v} className="card" onClick={()=>go(v)}><IconTile d={ic} tone={tone} size="lg"/><b>{t}</b><small>{d}</small></button>))}</div>
    <a className="card fb-card" href={FB_URL} target="_blank" rel="noreferrer"><span className="tile tile-lg fb-tile" aria-hidden="true"><FbIcon s={30}/></span><span><b>تابعنا على فيسبوك</b><br/><small>صفحة عمر قويدري الرسمية: جديد DZ RESEARCH والمنشورات للطلبة</small></span></a>
    <div className="notice"><Icon d={I.info} s={19}/><span>تنبيه أكاديمي: المحتوى المولّد مسودة منظمة للمراجعة والتطوير، والمراجع الحقيقية تُجلب من Crossref وOpenAlex مع شارة التحقق. لا تُخترع أرقام صفحات أبدًا.</span></div>
  </section>);
}
function Field({label,children}){return(<label className="field"><span>{label}</span>{children}</label>);}
function NewResearch({custom,profile,onDone,notify}){
  const [step,setStep]=useState(1);
  const [meta,setMeta]=useState({topic:'',university:profile.university||'',faculty:'',department:'',specialty:profile.specialty||'العلوم الاقتصادية',
    level:'السنة الثالثة ليسانس',module:'',language:'ar',docType:'research',preset:'standard',student:profile.name||'',students:[],groupResearch:false,supervisor:'',year:'2026 / 2027',citationStyle:'traditional',footnoteNumbering:'restart',mabahithCount:3,matalibCount:3,caseStudy:false});
  const [analysis,setAnalysis]=useState(null);
  const [type,setType]=useState('normal'); const [pages,setPages]=useState(10);
  const [refsLoading,setRefsLoading]=useState(false);
  const set=(k,v)=>setMeta(m=>({...m,[k]:v}));
  const analyze=async()=>{
    if(meta.topic.trim().length<8){notify('اكتب موضوع البحث أولًا');return;}
    const a=analyzeTopic(meta); setAnalysis(a); setStep(2);
    setRefsLoading(true);
    const live=await fetchReferences(meta.topic,8,meta.specialty);
    if(live.length) setAnalysis(prev=>prev?{...prev,references:selectReferences([...live,...prev.references],meta.specialty,meta.topic,{caseStudy:meta.caseStudy})}:prev);
    setRefsLoading(false);
  };
  const setA=(k,v)=>setAnalysis(a=>({...a,[k]:v}));
  const setPlan=plan=>setAnalysis(a=>({...a,plan}));
  const setCounts=(nb,nt)=>{setMeta(m=>({...m,mabahithCount:nb,matalibCount:nt}));
    if(analysis)setPlan(adjustPlan(analysis.plan,meta.topic,nb,nt,{caseStudy:meta.caseStudy}));};
  const setCaseStudy=on=>{set('caseStudy',on);
    if(analysis){setPlan(applyCaseStudy(analysis.plan,meta.topic,on));
      setAnalysis(a=>({...a,caseStudy:on,method:on
        ?((a.method||'').includes('دراسة حالة')?a.method:(a.method||'المنهج الوصفي التحليلي').replace(/\.$/,'')+'، مع دراسة حالة تطبيقية على السياق الجزائري.')
        :(a.method||'').replace(/،? مع دراسة حالة[^.]*\./g,'.')}));}};
  const generate=()=>{
    const p=type==='detailed'?30:type==='normal'?10:type==='licence'?40:type==='master'?70:pages;
    const docType=type==='licence'||type==='master'?type:'research';
    const names=[meta.student,...(meta.groupResearch?meta.students:[])].map(x=>(x||'').trim()).filter(Boolean);
    onDone(generateResearch({...meta,docType,student:names.join('، '),students:names},analysis,analysis.plan,p));
  };
  if(step===1)return(<section className="panel new-research"><SectionTitle icon={I.plus} tone="plum">إنشاء بحث جديد</SectionTitle>
    <div className="shot-form">
      <Field label="الجامعة"><input list="unis" value={meta.university} onChange={e=>set('university',e.target.value)} placeholder="اختر أو اكتب"/>
        <datalist id="unis">{[...UNIVERSITIES,...custom.universities].map(u=><option key={u} value={u}/>)}</datalist></Field>
      <Field label="الكلية - مهم لضبط الخطة"><input list="facs" value={meta.faculty} onChange={e=>set('faculty',e.target.value)} placeholder="كلية العلوم الاقتصادية"/>
        <datalist id="facs">{facultiesOf(meta.university).map(f=><option key={f} value={f}/>)}</datalist></Field>
      <div className="student-card">
        <div className="student-head">
          <span className="student-label">اسم الطالب(ة)</span>
          <label className="group-toggle"><span>بحث جماعي؟</span>
            <button type="button" role="switch" aria-checked={meta.groupResearch} aria-label="بحث جماعي"
              className={'switch'+(meta.groupResearch?' on':'')}
              onClick={()=>{const on=!meta.groupResearch;set('groupResearch',on);
                if(on&&!meta.students.length)set('students',['']);}}><span className="knob"/></button>
          </label>
        </div>
        <input value={meta.student} onChange={e=>set('student',e.target.value)} placeholder="الاسم واللقب"/>
        {meta.groupResearch&&<div className="group-names">
          {meta.students.map((n,i)=>(
            <div className="row" key={i}>
              <input value={n} placeholder={`اسم الطالب(ة) ${i+2}`}
                onChange={e=>set('students',meta.students.map((x,j)=>j===i?e.target.value:x))}/>
              <button type="button" aria-label="حذف طالب" onClick={()=>set('students',meta.students.filter((_,j)=>j!==i))}><Icon d={I.trash} s={17}/></button>
            </div>))}
          <button type="button" onClick={()=>set('students',[...meta.students,''])}><Icon d={I.plus} s={17}/> إضافة طالب(ة)</button>
        </div>}
      </div>
      <Field label="اسم الأستاذ(ة)"><input value={meta.supervisor} onChange={e=>set('supervisor',e.target.value)} placeholder="د. ..."/></Field>
      <Field label="المقياس أو المادة - مهم جدا"><input value={meta.module} onChange={e=>set('module',e.target.value)} placeholder="مثال: سلوك المستهلك"/></Field>
      <Field label="عنوان البحث">
        <textarea rows={3} value={meta.topic} onChange={e=>set('topic',e.target.value)}
          placeholder="مثال: دور الذكاء الاصطناعي في تطوير التسويق الإلكتروني في الجزائر"/></Field>
      <div className="actions"><VoiceButton onText={t=>set('topic',t)} notify={notify}/>
        <span className="muted">بحث صوتي: املِ عنوان بحثك بصوتك (حسب دعم المتصفح)</span></div>
    </div>
    <details className="more-options"><summary>خيارات إضافية — القسم، التخصص، المستوى، نظام التهميش</summary>
    <div className="form-grid">
      <Field label="القسم"><input list="deps" value={meta.department} onChange={e=>set('department',e.target.value)}/>
        <datalist id="deps">{departmentsOf(meta.faculty).map(d=><option key={d} value={d}/>)}</datalist></Field>
      <Field label="التخصص"><select value={meta.specialty} onChange={e=>set('specialty',e.target.value)}>
        {[...SPECIALTIES,...custom.specialties].map(s=><option key={s}>{s}</option>)}</select></Field>
      <Field label="المستوى الدراسي"><select value={meta.level} onChange={e=>set('level',e.target.value)}>
        {LEVELS.map(s=><option key={s}>{s}</option>)}</select></Field>
      <Field label="لغة البحث"><select value={meta.language} onChange={e=>set('language',e.target.value)}>
        <option value="ar">العربية</option><option value="fr">الفرنسية</option><option value="en">الإنجليزية</option></select></Field>
      <Field label="قالب الجامعة (التنسيق)"><select value={meta.preset} onChange={e=>set('preset',e.target.value)}>
        {UNIVERSITY_PRESETS.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></Field>
      <Field label="نظام التهميش والتوثيق"><select value={meta.citationStyle} onChange={e=>set('citationStyle',e.target.value)}>
        {CITATION_STYLES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></Field>
      {isFootnoteSystem(meta.citationStyle)&&<Field label="ترقيم الحواشي"><select value={meta.footnoteNumbering} onChange={e=>set('footnoteNumbering',e.target.value)}>
        <option value="restart">يتجدد كل صفحة (1، 2، 3)</option><option value="continuous">متسلسل عبر البحث</option></select></Field>}
    </div></details>
    <PlanOptions mabahithCount={meta.mabahithCount} matalibCount={meta.matalibCount} caseStudy={meta.caseStudy}
      onCounts={setCounts} onCaseStudy={setCaseStudy}/>
    <p className="muted">كل المعلومات اختيارية عدا عنوان البحث — يمكنك تجاوزها وإكمالها لاحقًا في صفحة الغلاف. عدد المباحث والمطالب ودراسة الحالة يمكنك تغييرها أيضًا في خطة البحث بعد التحليل.</p>
    <button className="primary big" onClick={analyze}><Icon d={I.search}/> تحليل موضوع البحث</button></section>);
  return(<section className="panel"><SectionTitle icon={I.search} tone="navy">تحليل الموضوع — راجع وعدّل قبل الإنشاء</SectionTitle>
    <p className="muted">مقترحات محرك التحليل المحلي الذكي{profile.aiKey?' (مفتاح AI الخارجي محفوظ في حسابك)':''}. لن يبدأ إنشاء البحث الكامل إلا بعد موافقتك على الخطة.</p>
    <Field label="العنوان الأكاديمي المقترح"><input value={analysis.title} onChange={e=>setA('title',e.target.value)}/></Field>
    <Field label="مقدمة أولية (نصف صفحة، بلا أسئلة فرعية)"><textarea rows={4} value={analysis.introDraft} onChange={e=>setA('introDraft',e.target.value)}/></Field>
    <Field label="الإشكالية — سؤال واحد حول البحث"><textarea rows={2} value={analysis.problematique} onChange={e=>setA('problematique',e.target.value)}/></Field>
    <Field label="الفرضيات (سطر لكل فرضية)"><textarea rows={3} value={analysis.hypotheses.join('\n')} onChange={e=>setA('hypotheses',e.target.value.split('\n'))}/></Field>
    <div className="form-grid">
      <Field label="أهمية البحث"><textarea rows={3} value={analysis.importance} onChange={e=>setA('importance',e.target.value)}/></Field>
      <Field label="المنهج العلمي"><textarea rows={3} value={analysis.method} onChange={e=>setA('method',e.target.value)}/></Field>
    </div>
    <SectionTitle level={3} icon={I.layers} tone="teal">خطة البحث — مباحث ومطالب فقط (بلا فصول)</SectionTitle>
    <PlanEditor plan={analysis.plan} setPlan={setPlan} topic={meta.topic}
      mabahithCount={meta.mabahithCount} matalibCount={meta.matalibCount} caseStudy={meta.caseStudy}
      onCounts={setCounts} onCaseStudy={setCaseStudy}/>
    <SectionTitle level={3} icon={I.sliders} tone="gold">نوع البحث</SectionTitle>
    <div className="type-row">
      {[['normal','البحث العادي','حوالي 10 صفحات (نحو 3000 كلمة)',I.file,'teal'],['detailed','البحث المفصل','حوالي 30 صفحة (نحو 9000 كلمة)',I.book,'navy'],
        ['licence','مذكرة تخرج ليسانس','قالب كامل حوالي 40 صفحة، 3 مباحث وجانب تطبيقي',I.graduation,'plum'],
        ['master','مذكرة تخرج ماستر','قالب كامل حوالي 70 صفحة، 4 مباحث (دراسة الحالة اختيارية)',I.graduation,'rust'],
        ['custom','مخصص','اختر عدد الصفحات (نحو 300 كلمة/صفحة)',I.sliders,'gold']].map(([v,t,d,ic,tone])=>(
        <button key={v} className={'type-card'+(type===v?' active':'')} onClick={()=>{setType(v);
          if(v==='licence'||v==='master'){const st=thesisStructure(v);setMeta(m=>({...m,mabahithCount:st.mabahith,matalibCount:st.matalib}));setPlan(proposePlan(meta.topic,st.mabahith,st.matalib,{caseStudy:meta.caseStudy}));}
        }}><IconTile d={ic} tone={tone}/><b>{t}</b><small>{d}</small></button>))}
    </div>
    {type==='custom'&&<Field label={`عدد الصفحات: ${pages}`}><input type="range" min="5" max="60" value={pages} onChange={e=>setPages(+e.target.value)}/></Field>}
    <SectionTitle level={3} icon={I.shieldCheck} tone="teal">مراجع البحث ({analysis.references.length} من 7–8 — جزائرية وعربية أولًا، كل مرجع متحقق منه أكثر من 3 مرات، والأجنبي مترجم) {refsLoading&&'(جارٍ جلب مراجع حقيقية من Crossref وOpenAlex...)'}</SectionTitle>
    <RefList refs={analysis.references} style={meta.citationStyle}/>
    <div className="actions">
      <button onClick={()=>setStep(1)}><Icon d={I.back} s={17}/> رجوع</button>
      <button onClick={analyze}><Icon d={I.refresh} s={18}/> إعادة توليد المقترحات</button>
      <button className="primary big" onClick={generate}><Icon d={I.check}/> أوافق على الخطة — أنشئ البحث</button>
    </div></section>);
}
function CountChooser({label,value,min,max,onChange}){
  return(<div className="count-chooser">
    <span className="count-label">{label}</span>
    <div className="count-controls">
      <button type="button" aria-label={`إنقاص ${label}`} disabled={value<=min} onClick={()=>onChange(value-1)}><Icon d={I.minus} s={18}/></button>
      <select aria-label={label} value={value} onChange={e=>onChange(+e.target.value)}>
        {Array.from({length:max-min+1},(_,i)=>min+i).map(n=><option key={n} value={n}>{n}</option>)}
      </select>
      <button type="button" aria-label={`زيادة ${label}`} disabled={value>=max} onClick={()=>onChange(value+1)}><Icon d={I.plus} s={18}/></button>
    </div>
  </div>);
}
function PlanOptions({mabahithCount,matalibCount,caseStudy,onCounts,onCaseStudy}){
  return(<div className="plan-options">
    <CountChooser label="عدد المباحث" value={mabahithCount} min={1} max={6}
      onChange={n=>onCounts(n,matalibCount)}/>
    <CountChooser label="المطالب في كل مبحث" value={matalibCount} min={1} max={5}
      onChange={n=>onCounts(mabahithCount,n)}/>
    <div className="case-toggle">
      <span><b>إضافة دراسة حالة</b><small>{caseStudy?'مفعّلة: مبحث/مطلب دراسة حالة مع استبيان وجدول تحليل':'بدون دراسة حالة (اختياري)'}</small></span>
      <button type="button" role="switch" aria-checked={caseStudy} aria-label="إضافة دراسة حالة"
        className={'switch'+(caseStudy?' on':'')} onClick={()=>onCaseStudy(!caseStudy)}><span className="knob"/></button>
    </div>
  </div>);
}
function PlanEditor({plan,setPlan,topic,mabahithCount,matalibCount,caseStudy,onCounts,onCaseStudy}){
  const upd=(bi,fn)=>setPlan(plan.map((b,i)=>i===bi?fn({...b,matalib:[...b.matalib]}):b));
  return(<div className="plan">
    <PlanOptions mabahithCount={mabahithCount||plan.length} matalibCount={matalibCount||plan[0]?.matalib.length||3}
      caseStudy={!!caseStudy} onCounts={onCounts} onCaseStudy={onCaseStudy}/>
    <div className="actions">
      <span>الخطة الحالية: {plan.length} مباحث · {plan.reduce((n,b)=>n+b.matalib.length,0)} مطالب{caseStudy?' · مع دراسة حالة':' · بدون دراسة حالة'}</span>
      <button onClick={()=>setPlan(proposePlan(topic,plan.length,matalibCount||3,{caseStudy}))}><Icon d={I.refresh} s={16}/> اقتراح تلقائي</button>
    </div>
    {plan.map((b,bi)=>(<div key={b.id} className="mabhath">
      <div className="row"><IconTile d={I.layers} tone="navy" size="sm"/><b>المبحث {ord(bi+1)}:</b>
        <input value={b.title} onChange={e=>upd(bi,x=>({...x,title:e.target.value}))}/>
        <button aria-label="أعلى" disabled={bi===0} onClick={()=>{const c=[...plan];[c[bi-1],c[bi]]=[c[bi],c[bi-1]];setPlan(c);}}><Icon d={I.up} s={16}/></button>
        <button aria-label="أسفل" disabled={bi===plan.length-1} onClick={()=>{const c=[...plan];[c[bi+1],c[bi]]=[c[bi],c[bi+1]];setPlan(c);}}><Icon d={I.downArrow} s={16}/></button></div>
      {b.matalib.map((m,mi)=>(<div key={m.id} className="row matlab">
        <IconTile d={I.list} tone="teal" size="sm"/><span>المطلب {ord(mi+1)}:</span>
        <input value={m.title} onChange={e=>upd(bi,x=>{x.matalib[mi]={...m,title:e.target.value};return x;})}/>
        <button onClick={()=>upd(bi,x=>{x.matalib[mi]={...m,furou:[...(m.furou||[]),{id:'f'+Date.now(),title:'فرع جديد',content:''}]};return x;})}><Icon d={I.branch} s={16}/> فرع</button>
        <button aria-label="حذف المطلب" disabled={b.matalib.length<=1} onClick={()=>upd(bi,x=>{x.matalib=x.matalib.filter((_,j)=>j!==mi);return x;})}><Icon d={I.trash} s={16}/></button>
        {(m.furou||[]).map((f,fi)=>(<div key={f.id} className="row far3"><IconTile d={I.branch} tone="gold" size="sm"/><span>الفرع {ord(fi+1)}:</span>
          <input value={f.title} onChange={e=>upd(bi,x=>{const fu=[...m.furou];fu[fi]={...f,title:e.target.value};x.matalib[mi]={...m,furou:fu};return x;})}/></div>))}
      </div>))}
      <button onClick={()=>upd(bi,x=>{x.matalib.push({id:'t'+Date.now(),title:'مطلب جديد',furou:[],content:''});return x;})}><Icon d={I.plus} s={16}/> إضافة مطلب</button>
    </div>))}
  </div>);
}
function RefBadges({r}){
  const v=r.checks?r:verifyReference(r);
  return(<>
    <span className={'badge '+(v.verified3?'ok':'warn')}><Icon d={v.verified3?I.shieldCheck:I.alert} s={13}/>{v.verified3?`متحقق منه ×3 (${v.checksPassed}/4)`:'يحتاج مراجعة'}</span>
    <span className="badge badge-origin"><Icon d={v.origin==='dz'?I.flag:v.origin==='foreign'?I.languages:I.globe} s={13}/>{ORIGIN_LABEL[v.origin]||''}</span>
  </>);
}
function RefList({refs,style,onRemove}){
  if(!refs?.length)return <p className="muted">لا مراجع بعد.</p>;
  return(<ul className="refs">{sortRefsAlphabetical(refs.map((r,i)=>({...verifyReference(r),_i:i}))).map((r)=>(<li key={r.id||r._i}>
    <RefBadges r={r}/>
    <span>{formatRef(r,style)}</span>
    {r.url&&<a className="src-link" href={r.url} target="_blank" rel="noreferrer"><Icon d={I.external} s={14}/> المصدر</a>}
    <small>{r.source||''}{r.relevance?` · صلة ${r.relevance}`:''} · فحوص: {r.checks.map(c=>(c.ok?'ناجح: ':'غير مؤكد: ')+c.label).join('؛ ')}</small>
    {onRemove&&<button aria-label="حذف المرجع" onClick={()=>onRemove(r._i)}><Icon d={I.trash} s={15}/></button>}
  </li>))}</ul>);
}
function Mine({researches,setResearches,open,notify}){
  const importRef=useRef();
  const backup=()=>{const blob=new Blob([JSON.stringify(researches,null,2)],{type:'application/json'});
    if(window.DzAndroid&&window.DzAndroid.saveFile){const r=new FileReader();r.onload=()=>window.DzAndroid.saveFile('dz-research-backup.json',String(r.result).split(',')[1]);r.readAsDataURL(blob);return;} const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='dz-research-backup.json';a.click();};
  const restore=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const data=JSON.parse(t);
    if(Array.isArray(data)){setResearches(data);notify('تم استيراد النسخة الاحتياطية');}}catch(err){notify('ملف غير صالح');}});};
  return(<section className="panel"><SectionTitle icon={I.folder} tone="teal">بحوثي السابقة</SectionTitle>
    <div className="actions"><button onClick={backup}><Icon d={I.down} s={17}/> نسخة احتياطية JSON</button>
      <button onClick={()=>importRef.current.click()}><Icon d={I.upload} s={17}/> استيراد نسخة</button>
      <input ref={importRef} type="file" accept=".json" hidden onChange={restore}/></div>
    {!researches.length&&<p className="muted">لا بحوث محفوظة بعد. أنشئ بحثك الأول من «بحث جديد».</p>}
    <div className="grid">{researches.map(r=>(<div key={r.id} className="card static">
      <IconTile d={I.file} tone="teal"/>
      <b>{r.analysis.title}</b>
      <small>{r.meta.specialty} · {r.estimatedPages} صفحة تقريبًا · {r.wordCount} كلمة</small>
      <small>أُنشئ: {new Date(r.createdAt).toLocaleDateString('ar-DZ')} · آخر تعديل: {new Date(r.updatedAt).toLocaleDateString('ar-DZ')}</small>
      <div className="actions"><button className="primary" onClick={()=>open(r)}><Icon d={I.edit} s={16}/> فتح وتحرير</button>
        <button className="primary" onClick={async()=>{const how=await openPdf(r);notify(how==='opened'?'فُتح ملف PDF':'نُزّل ملف PDF');}}><Icon d={I.file} s={16}/> دخول مباشر إلى PDF</button>
        <button onClick={async()=>{await exportDocx(r);notify('نُزّل ملف Word — افتحه وعدّل فيه بحرية');}}><Icon d={I.edit} s={16}/> تعديل في Word</button>
        <button aria-label="حذف" onClick={()=>{if(confirm('حذف هذا البحث نهائيًا؟'))setResearches(researches.filter(x=>x.id!==r.id));}}><Icon d={I.trash} s={17}/></button></div>
    </div>))}</div></section>);
}
function Editor({r:initial,save,notify,justDone}){
  const [r,setR]=useState(()=>({...initial,footnotes:(initial.footnotes||[]).map((f,i)=>({id:'fn-old-'+i,...f}))}));
  const preset0=UNIVERSITY_PRESETS.find(p=>p.id===initial.meta.preset)||UNIVERSITY_PRESETS[0];
  const [fmt,setFmt]=useState({font:preset0.font,spacing:preset0.spacing});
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
  const enterPdf=async()=>{try{const how=await openPdf(r,fmt);
    notify(how==='opened'?'فُتح ملف PDF في تبويب جديد':'نُزّل ملف PDF على جهازك');}
    catch(e){notify('تعذر إنشاء ملف PDF — حاول مرة أخرى');}};
  return(<section className="panel editor"><SectionTitle icon={I.edit} tone="navy">محرر البحث</SectionTitle>
    <p className="muted">{r.wordCount} كلمة · حوالي {r.estimatedPages} صفحة · حفظ تلقائي على جهازك</p>
    {justDone&&<div className="done-banner">
      <span><b>تم إنجاز البحث</b><small>{r.analysis.title} · {r.plan.length} مباحث{r.meta.caseStudy?' · مع دراسة حالة':' · بدون دراسة حالة'}</small></span>
      <div className="done-actions">
        <button className="primary big pdf-enter" onClick={enterPdf}><Icon d={I.file}/> دخول مباشر إلى PDF</button>
        <button className="primary big word-edit" onClick={async()=>{await exportDocx(r,fmt);notify('نُزّل ملف Word — افتحه وعدّل فيه بحرية');}}><Icon d={I.edit}/> تعديل في Word</button>
      </div>
      <small className="done-note">ملف Word قابل للتعديل بالكامل: النص والعناوين والتهميش الحقيقي أسفل الصفحات.</small>
      <button onClick={()=>exportPdf(r,fmt)}><Icon d={I.down} s={17}/> تحميل PDF</button>
    </div>}
    <SectionTitle level={3} icon={I.bookmark} tone="plum">صفحة الغلاف</SectionTitle>
    <div className="form-grid">
      {[['university','الجامعة'],['faculty','الكلية'],['department','القسم'],['module','المقياس'],['student','إعداد الطالب'],['supervisor','إشراف الأستاذ'],['year','السنة الجامعية']].map(([k,l])=>(
        <Field key={k} label={l}><input value={r.meta[k]||''} onChange={e=>setMeta(k,e.target.value)}/></Field>))}
      <Field label="شعار الجامعة"><input type="file" accept="image/*" onChange={e=>{const f=e.target.files[0];if(!f)return;
        const rd=new FileReader();rd.onload=()=>setMeta('logo',rd.result);rd.readAsDataURL(f);}}/></Field>
    </div>
    {r.meta.logo?<img className="cover-logo" src={r.meta.logo} alt="شعار الجامعة"/>
      :r.meta.university&&<div className="uni-emblem" aria-hidden="true">{r.meta.university.replace(/^جامعة\s*/,'').split(/\s+/).slice(0,2).map(w=>w[0]).join(' ')}</div>}
    <p className="muted">شعار الجامعة: ارفع الشعار الرسمي من جامعتك ليظهر على الغلاف؛ دون رفع يظهر رمز بأحرف الجامعة الأولى (ليس شعارًا رسميًا). اسم الطالب يظهر بارزًا على الغلاف.</p>
    <div className="form-grid">
      <Field label="نظام التهميش والتوثيق"><select value={r.meta.citationStyle||'traditional'} onChange={e=>setMeta('citationStyle',e.target.value)}>
        {CITATION_STYLES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></Field>
      {isFootnoteSystem(r.meta.citationStyle||'traditional')&&<Field label="ترقيم الحواشي"><select value={r.meta.footnoteNumbering||'restart'} onChange={e=>setMeta('footnoteNumbering',e.target.value)}>
        <option value="restart">يتجدد كل صفحة (1، 2، 3)</option><option value="continuous">متسلسل عبر البحث</option></select></Field>}
    </div>
    <div className="actions"><button onClick={()=>{
      const refs=r.references||[]; if(!refs.length){notify('لا مراجع بعد');return;}
      const anchors=[]; r.plan.forEach(b=>b.matalib.forEach(m=>{
        (m.content||'').split('\n\n').filter(Boolean).forEach((_,pi)=>anchors.push('matlab:'+m.id+':'+pi));
        (m.furou||[]).forEach(f=>(f.content||'').split('\n\n').filter(Boolean).forEach((_,pi)=>anchors.push('far3:'+f.id+':'+pi)));}));
      const seen=new Set(); let prev=null;
      const footnotes=anchors.map((anchor,i)=>{const ref=refs[i%refs.length];const key=ref.id||(ref.author+'|'+ref.title);
        const built=buildCitation(ref,r.meta.citationStyle||'traditional',{index:refs.indexOf(ref)+1,ibid:key===prev,seen:seen.has(key)});
        seen.add(key);prev=key;
        return {id:'fn-'+i,anchor,refKey:key,text:isFootnoteSystem(r.meta.citationStyle||'traditional')?built.note:built.inText};});
      setR(x=>({...x,footnotes}));notify('أُعيد توليد التهميش بالنظام المختار — الخاتمة والمقدمة بلا تهميش');
    }}><Icon d={I.refresh} s={16}/> إعادة توليد التهميش بالنظام المختار</button></div>
    <Field label="عنوان البحث"><input value={r.analysis.title} onChange={e=>setR(x=>({...x,analysis:{...x.analysis,title:e.target.value}}))}/></Field>
    <SectionTitle level={3} icon={I.book} tone="navy">المقدمة</SectionTitle>
    <textarea rows={10} value={r.intro} onChange={e=>setR(x=>({...x,intro:e.target.value}))}/>
    <p className="muted">المقدمة نصف صفحة في صفحة وحدها، بلا أسئلة فرعية وبلا تهميش، مع إشكالية سؤال واحد حول البحث. خطة البحث في صفحة وحدها بعدها، وكل مطلب يبدأ في صفحة جديدة، والتهميش في جميع صفحات المطالب.</p>
    {r.plan.map((b,bi)=>(<div key={b.id}><SectionTitle level={3} icon={I.layers} tone="navy">المبحث {ord(bi+1)}: {b.title}</SectionTitle>
      {b.matalib.map((m,mi)=>(<div key={m.id} className="matlab-edit">
        <h4 className="matlab-title"><IconTile d={I.list} tone="teal" size="sm"/>المطلب {ord(mi+1)}: {m.title}</h4>
        <textarea rows={7} value={m.content} onChange={e=>setMatlab(bi,mi,e.target.value)}/>
        <div className="actions">
          <button onClick={()=>tool(bi,mi,'rephrase')}><Icon d={I.wand} s={16}/> إعادة صياغة</button>
          <button onClick={()=>tool(bi,mi,'expand')}><Icon d={I.expand} s={16}/> توسيع</button>
          <button onClick={()=>tool(bi,mi,'shorten')}><Icon d={I.shrink} s={16}/> اختصار</button>
          <button onClick={()=>setMatlab(bi,mi,m.content+'\n\n| العنصر | القيمة |\n|---|---|\n| مثال | ... |')}><Icon d={I.table} s={16}/> جدول</button>
          <button onClick={()=>setMatlab(bi,mi,m.content+'\n\n«اقتباس موثق» (المؤلف، السنة).')}><Icon d={I.quote} s={16}/> اقتباس</button>
          <button onClick={()=>addFootnote('matlab:'+m.id+':0','المطلب '+ord(mi+1))}><Icon d={I.footnote} s={16}/> هامش أسفل الصفحة</button>
        </div>
        {(m.furou||[]).map((f,fi)=>(<div key={f.id}><h5 className="matlab-title"><IconTile d={I.branch} tone="gold" size="sm"/>الفرع {ord(fi+1)}: {f.title}</h5>
          <textarea rows={4} value={f.content} onChange={e=>setR(x=>{const plan=x.plan.map((bb,i)=>i!==bi?bb:{...bb,matalib:bb.matalib.map((mm,j)=>j!==mi?mm:{...mm,furou:mm.furou.map((ff,k)=>k!==fi?ff:{...ff,content:e.target.value})})});return {...x,plan};})}/></div>))}
      </div>))}
    </div>))}
    <SectionTitle level={3} icon={I.award} tone="gold">الخاتمة</SectionTitle>
    <textarea rows={8} value={r.conclusion} onChange={e=>setR(x=>({...x,conclusion:e.target.value}))}/>
    <p className="muted">الخاتمة في صفحة وحدها وبدون تهميش.</p>
    <SectionTitle level={3} icon={I.footnote} tone="gold">التهميش أسفل كل صفحة ({fnNumbered.length})</SectionTitle>
    <p className="muted">المقدمة والخاتمة بدون تهميش. أنظمة الحواشي: هامش أسفل كل صفحة مطالب برقم مرتفع وترقيم يتجدد أو يتسلسل حسب اختيارك. أنظمة المؤلف–السنة والأرقام: الإحالة داخل النص وقائمة مراجع مرتبة أبجديًا أو حسب الظهور. مراجع البحث 7–8 حقيقية، عربية حسب التخصص أولًا.</p>
    {fnNumbered.map(f=>(<div key={f.id} className="row"><span>{fnPageInfo[f.id]?`صفحة ${fnPageInfo[f.id].page} · رقم ${fnPageInfo[f.id].n}`:''}</span>
      <input value={f.text} onChange={e=>setR(x=>({...x,footnotes:x.footnotes.map(ff=>(ff.id||'')===f.id?{...ff,text:e.target.value}:ff)}))}/>
      <button aria-label="حذف هامش" onClick={()=>setR(x=>({...x,footnotes:x.footnotes.filter(ff=>(ff.id||'')!==f.id)}))}><Icon d={I.trash} s={15}/></button></div>))}
    {!fnNumbered.length&&<p className="muted">لا هوامش بعد — أضف هامشًا من أزرار «هامش أسفل الصفحة» عند كل مطلب.</p>}
    <SectionTitle level={3} icon={I.shieldCheck} tone="teal">المراجع والمصادر ({r.references.length} من 7–8)</SectionTitle>
    <RefList refs={r.references} style={r.meta.citationStyle}
      onRemove={i=>setR(x=>({...x,references:x.references.filter((_,j)=>j!==i)}))}/>
    <div className="row"><input value={refQuery} onChange={e=>setRefQuery(e.target.value)} placeholder="ابحث عن مراجع حقيقية..."/>
      <button onClick={searchRefs} disabled={searching}><Icon d={I.search} s={17}/> {searching?'جارٍ البحث...':'بحث Crossref/OpenAlex'}</button></div>
    <div className="actions">{asjpSearchLinks(r.meta.topic).map(l=>(
      <a key={l.url} className="btn" href={l.url} target="_blank" rel="noreferrer"><Icon d={I.external} s={15}/> {l.label}</a>))}</div>
    {found.length>0&&<ul className="refs">{found.map((f,i)=>(<li key={i}>
      <RefBadges r={f}/>
      <span>{formatRef(f,r.meta.citationStyle)}</span>
      <button onClick={()=>{if(r.references.length>=8){notify('مراجع البحث 7–8 كحد أقصى — احذف مرجعًا أولًا');return;} setR(x=>({...x,references:[...x.references,f]}));notify('أُضيف المرجع');}}><Icon d={I.plus} s={15}/> إضافة</button></li>))}</ul>}
    <SectionTitle level={3} icon={I.down} tone="navy">التصدير والتنسيق</SectionTitle>
    <div className="form-grid">
      <Field label="الخط"><select value={fmt.font} onChange={e=>setFmt({...fmt,font:e.target.value})}>
        <option>Traditional Arabic</option><option>Arial</option><option>Times New Roman</option></select></Field>
      <Field label="تباعد الأسطر"><select value={fmt.spacing} onChange={e=>setFmt({...fmt,spacing:+e.target.value})}>
        <option value="1">1</option><option value="1.5">1.5</option><option value="2">2</option></select></Field>
    </div>
    <p className="muted">A4 · نص 14 · عناوين 16 · تهميش 10 أسفل كل صفحة برقم مرتفع في النص وترقيم يتجدد كل صفحة (1، 2، 3) · مقدمة وحدها بلا تهميش · خطة وحدها · كل مطلب في صفحة · هوامش 2.5 سم · في المعاينة وWord وPDF.</p>
    <div className="actions">
      <button className="primary big pdf-enter" onClick={enterPdf}><Icon d={I.file}/> دخول مباشر إلى PDF</button>
      <button className="primary big word-edit" onClick={async()=>{await exportDocx(r,fmt);notify('نُزّل ملف Word — افتحه وعدّل فيه بحرية');}}><Icon d={I.edit}/> تعديل في Word</button>
      <button className="primary big" onClick={()=>exportPdf(r,fmt)}><Icon d={I.down}/> تحميل PDF</button>
      <button onClick={()=>setPreview(!preview)}><Icon d={I.eye} s={17}/>{preview?'إخفاء معاينة الصفحات':'معاينة الصفحات والتهميش'}</button>
      <button onClick={()=>{setPreview(true);setTimeout(()=>window.print(),350);}}><Icon d={I.printer} s={17}/> طباعة</button>
      <button className="primary big" onClick={()=>exportPptx(r)}><Icon d={I.presentation}/> عرض تقديمي PowerPoint</button>
      <button onClick={()=>{const link=location.origin+location.pathname+'#share='+encodeShare(r);
        navigator.clipboard?.writeText(link);notify('نُسخ رابط مشاركة البحث — أرسله لأستاذك المشرف');}}><Icon d={I.share} s={17}/> مشاركة البحث برابط</button>
      <button onClick={async()=>{try{await cloudSaveResearch(deviceId(),r);notify('حُفظ بحثك سحابيًا على حساب جهازك');}
        catch(e){notify('الحفظ السحابي غير مفعّل بعد — بحوثك محفوظة على جهازك مع نسخة JSON');}}}><Icon d={I.cloud} s={17}/> حفظ سحابي</button>
    </div>
    <ResearchTools r={r} setR={setR} notify={notify}/>
    {preview&&<PagesPreview r={r}/>}
  </section>);
}
function PagesPreview({r}){
  const pages=useMemo(()=>paginateResearch(r),[r]);
  return(<div className="pages-preview">{pages.map((pg,pi)=>(
    <div key={pi} className="a4-page">
      {pg.cover?(<div className="a4-cover">
        {pg.logo?<img className="a4-logo" src={pg.logo} alt="شعار الجامعة"/>
          :pg.university&&<div className="uni-emblem big">{pg.university.replace(/^جامعة\s*/,'').split(/\s+/).slice(0,2).map(w=>w[0]).join(' ')}</div>}
        {pg.cover.map((l,i)=>(<p key={i} className={i===5?'a4-title':l.startsWith('إعداد الطالب')?'a4-student':''}>{l||'\u00a0'}</p>))}</div>)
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
  return(<section className="panel"><SectionTitle icon={I.lib} tone="plum">المكتبة العلمية</SectionTitle>
    <p className="muted">بحث حي في Crossref وOpenAlex (كتب ومقالات)، ومجلات جزائرية محكمة على ASJP. احترامًا لحقوق النشر نربط للمصادر ولا نعيد نشرها.</p>
    <div className="row"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="المؤلف، العنوان، الموضوع، التخصص..."
      onKeyDown={e=>e.key==='Enter'&&search()}/>
      <select value={type} onChange={e=>setType(e.target.value)}><option>الكل</option><option>مقال</option><option>مرجع</option></select>
      <button className="primary" onClick={search} disabled={loading}><Icon d={I.search} s={17}/> {loading?'جارٍ البحث...':'بحث'}</button></div>
    <RefList refs={results} style="traditional"/>
    <SectionTitle level={3} icon={I.book} tone="teal">مجلات علمية جزائرية — ASJP</SectionTitle>
    <div className="grid">{ASJP_JOURNALS.map(j=>(<a key={j.url} className="card" href={j.url} target="_blank" rel="noreferrer">
      <IconTile d={I.book} tone="plum"/><b>{j.name}</b><small>{j.field}</small></a>))}</div>
    <SectionTitle level={3} icon={I.uni} tone="navy">مذكرات وأطروحات جزائرية</SectionTitle>
    <div className="actions">
      <a className="btn" target="_blank" rel="noreferrer" href={`https://www.google.com/search?q=${encodeURIComponent('مذكرة ماستر pdf site:dz '+(q||''))}`}><Icon d={I.external} s={16}/> مذكرات ماستر PDF</a>
      <a className="btn" target="_blank" rel="noreferrer" href={`https://www.google.com/search?q=${encodeURIComponent('أطروحة دكتوراه pdf site:dz '+(q||''))}`}><Icon d={I.external} s={16}/> أطروحات دكتوراه PDF</a>
      <a className="btn" target="_blank" rel="noreferrer" href={`https://scholar.google.com/scholar?q=${encodeURIComponent(q)}`}><Icon d={I.external} s={16}/> Google Scholar</a>
    </div>
    {custom.library.length>0&&<><SectionTitle level={3} icon={I.admin} tone="plum">إضافات الإدارة</SectionTitle><RefList refs={custom.library} style="traditional"/></>}
  </section>);
}
function ListPage({title,items,icon}){
  const [q,setQ]=useState('');
  const filtered=items.filter(i=>i.includes(q));
  return(<section className="panel"><SectionTitle icon={icon} tone="navy">{title} ({filtered.length})</SectionTitle>
    <div className="row"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="ابحث..."/></div>
    <div className="grid">{filtered.map((i,idx)=>(<div key={i} className="card static"><IconTile d={icon} tone={TONES[idx%TONES.length]}/><b>{i}</b></div>))}</div>
    <p className="muted">قائمة قابلة للتحديث من لوحة الإدارة. لا يُعرض أي اسم على أنه معتمد رسميًا دون تحقق.</p></section>);
}
function Help(){return(<section className="panel"><SectionTitle icon={I.help} tone="teal">المساعدة</SectionTitle>
  <ol className="help">
    <li><b>اكتب موضوع البحث</b> في «بحث جديد» مع جامعتك وتخصصك (اختياري).</li>
    <li><b>راجع التحليل</b>: العنوان، الإشكالية، الفرضيات، وخطة المباحث والمطالب — عدّل كل شيء قبل الموافقة. لا فصول أبدًا.</li>
    <li><b>اختر نوع البحث</b>: عادي 10 صفحات، مفصل 30 صفحة، أو عدد مخصص.</li>
    <li><b>حرّر بحثك</b>: فقرات، جداول، اقتباسات، ومراجع حقيقية من Crossref وOpenAlex.</li>
    <li><b>التنسيق مثل جامعات الجزائر</b>: المقدمة نصف صفحة في صفحة وحدها، بلا أسئلة فرعية وبلا تهميش، مع إشكالية سؤال واحد حول البحث؛ خطة البحث في صفحة وحدها، كل مطلب في صفحة وحدها، والتهميش في جميع صفحات المطالب أسفل كل صفحة بترقيم يتجدد كل صفحة (1، 2، 3) ورقم مرتفع في النص، من 7–8 مراجع حقيقية.</li>
    <li><b>عدد المباحث والمطالب</b>: اختر من 1 إلى 6 مباحث ومن 1 إلى 5 مطالب في كل مبحث بأزرار الزيادة والنقصان أو الاختيار المباشر، في إنشاء البحث أو في خطة البحث.</li>
    <li><b>دراسة الحالة اختيارية</b>: مفتاح «إضافة دراسة حالة» مغلق افتراضيًا فيكون البحث بدون دراسة حالة؛ فعّله فقط إن طلبها أستاذك فتُضاف مع استبيان وجدول تحليل.</li>
    <li><b>عند إنجاز البحث</b> اضغط «دخول مباشر إلى PDF» لفتح ملف البحث مباشرة، أو «تعديل في Word» لتنزيل ملف Word قابل للتعديل بالكامل بحواشٍ حقيقية، أو «تحميل PDF» لتنزيله.</li>
  </ol>
  <SectionTitle level={3} icon={I.footnote} tone="gold">نظام التهميش والتوثيق الأكاديمي</SectionTitle>
  <ul className="help">
    <li>أنظمة متاحة: التقليدي الجزائري، APA 6/7، Harvard، Chicago بنوعيه، MLA 8/9، ISO 690 بنوعيه، IEEE، Vancouver — اخترها من بحث جديد أو المحرر، أو ابنِ تهميشك من صفحة «التهميش والتوثيق». حواشٍ سفلية (Footnotes) بالطريقة التقليدية المعتمدة في البحوث الجامعية الجزائرية: رقم تسلسلي مرتفع بجانب كل معلومة مقتبسة أو مستندة إلى مصدر، وبيانات المرجع أسفل الصفحة نفسها بعد خط فاصل، لا في نهاية البحث فقط.</li>
    <li>الكتاب: المؤلف، عنوان الكتاب، دار النشر، مكان النشر، سنة النشر، رقم الصفحة. المقال العلمي: الباحث، عنوان المقال، اسم المجلة، المجلد، العدد، السنة، الصفحة. الموقع الإلكتروني: الكاتب إن وجد، عنوان المقال، اسم الموقع، الرابط، تاريخ الاطلاع.</li>
    <li>عند تكرار المرجع: «المرجع نفسه» عند التكرار المباشر و«المرجع السابق» عند العودة إليه. الترقيم تلقائي ويتجدد كل صفحة (1، 2، 3)، وكل هامش يظهر أسفل صفحة الاستشهاد — في المعاينة وPDF وWord فعليًا، لا مجرد أرقام إحالة.</li>
    <li>ممنوع اختلاق المراجع أو أرقام الصفحات أو الروابط: مصادر حقيقية قابلة للتحقق فقط، ورقم الصفحة يُذكر فقط إن تحقق من المصدر وإلا حُذف وعُلّم المرجع «يحتاج مراجعة».</li>
    <li>مراجع البحث 7–8 مراجع حقيقية فقط، كتب عربية حسب التخصص أولًا (جزائرية ثم عربية، والأجنبي مترجم)، وقائمة مراجع نهائية مرتبة أبجديًا أو حسب الظهور حسب النظام. الخاتمة بدون تهميش.</li>
  </ul>
  <div className="notice"><Icon d={I.shieldCheck} s={19}/><span>الجودة الأكاديمية: لا مراجع مخترعة، لا أرقام صفحات مخترعة، لا حشو بالتكرار. راجع بحثك دائمًا مع أستاذك قبل التسليم، واعتبر المحتوى المولّد مسودة للانطلاق لا بديلًا عن عملك العلمي.</span></div>
</section>);}
function Account({profile,setProfile,notify}){
  const set=(k,v)=>setProfile(p=>({...p,[k]:v}));
  return(<section className="panel"><SectionTitle icon={I.user} tone="slate">الحساب الشخصي</SectionTitle>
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
    <button className="primary" onClick={()=>notify('حُفظ ملفك')}><Icon d={I.save} s={17}/> حفظ</button></section>);
}
function Admin({custom,setCustom,researches,notify}){
  const [uni,setUni]=useState('');const [spec,setSpec]=useState('');
  return(<section className="panel"><SectionTitle icon={I.admin} tone="plum">لوحة تحكم الإدارة</SectionTitle>
    <div className="grid">
      <div className="card static"><IconTile d={I.folder} tone="teal"/><b>{researches.length}</b><small>بحث محفوظ على هذا الجهاز</small></div>
      <div className="card static"><IconTile d={I.uni} tone="navy"/><b>{UNIVERSITIES.length+custom.universities.length}</b><small>جامعة ومركز جامعي</small></div>
      <div className="card static"><IconTile d={I.spec} tone="rust"/><b>{SPECIALTIES.length+custom.specialties.length}</b><small>تخصص</small></div>
    </div>
    <SectionTitle level={3} icon={I.uni} tone="navy">إضافة جامعة / كلية</SectionTitle>
    <div className="row"><input value={uni} onChange={e=>setUni(e.target.value)} placeholder="اسم الجامعة أو الكلية"/>
      <button className="primary" onClick={()=>{if(uni.trim()){setCustom(c=>({...c,universities:[...c.universities,uni.trim()]}));setUni('');notify('أُضيفت');}}}><Icon d={I.plus} s={16}/> إضافة</button></div>
    <SectionTitle level={3} icon={I.spec} tone="rust">إضافة تخصص</SectionTitle>
    <div className="row"><input value={spec} onChange={e=>setSpec(e.target.value)} placeholder="اسم التخصص"/>
      <button className="primary" onClick={()=>{if(spec.trim()){setCustom(c=>({...c,specialties:[...c.specialties,spec.trim()]}));setSpec('');notify('أُضيف');}}}><Icon d={I.plus} s={16}/> إضافة</button></div>
    <p className="muted">إدارة محلية على هذا الجهاز: الجامعات، التخصصات، ومراقبة جودة المراجع عبر شارات التحقق في كل بحث.</p>
  </section>);
}

function CitationStudio({researches,notify}){
  const [ctx,setCtx]=useState(()=>{const university=UNIVERSITIES[0];const faculty=facultiesOf(university)[0];
    return {country:'الجزائر',university,faculty,department:departmentsOf(faculty)[0]||'',specialty:'التسويق',system:'traditional'};});
  const [ref,setRef]=useState({sourceType:'book',author:'',title:'',year:'',publisher:'',place:'',journal:'',volume:'',issue:'',pages:'',edition:'',translator:'',university:'',faculty:'',specialty:'',event:'',institution:'',lawNumber:'',date:'',officialJournal:'',site:'',url:'',accessed:''});
  const [page,setPage]=useState('');
  const [manual,setManual]=useState('');
  const [library,setLibrary]=useState(()=>load('dzr_ref_library',[]));
  const [libQ,setLibQ]=useState(''); const [libType,setLibType]=useState('الكل');
  const [order,setOrder]=useState('alpha');
  useEffect(()=>save('dzr_ref_library',library),[library]);
  const setC=(k,v)=>setCtx(c=>({...c,[k]:v})); const setR=(k,v)=>setRef(r=>({...r,[k]:v}));
  const citationFaculties=facultiesOf(ctx.university);
  const citationDepartments=departmentsOf(ctx.faculty);
  const setCitationUniversity=university=>{const faculty=facultiesOf(university)[0]||'';
    setCtx(c=>({...c,university,faculty,department:departmentsOf(faculty)[0]||''}));};
  const setCitationFaculty=faculty=>setCtx(c=>({...c,faculty,department:departmentsOf(faculty)[0]||''}));
  const built=buildCitation(ref,ctx.system,{page,index:1});
  const copy=async t=>{try{await navigator.clipboard.writeText(t);notify('نُسخ');}catch(e){notify('تعذر النسخ');}};
  const dups=findDuplicates(library);
  const shown=orderBibliography(library.filter(r=>(libType==='الكل'||r.sourceType===libType)&&
    ((r.author||'')+(r.title||'')).includes(libQ)),order==='alpha'?'traditional':'ieee',library.map(r=>r.id));
  const audit=researches[0]?auditCitations(researches[0]):null;
  const fields=[['author','المؤلف / الباحث'],['title','عنوان الكتاب أو المقال أو المصدر'],['year','سنة النشر'],
    ['publisher','دار النشر'],['place','مكان النشر'],['edition','الطبعة'],['translator','المترجم (للكتاب المترجم)'],
    ['journal','اسم المجلة'],['volume','المجلد'],['issue','العدد'],['pages','الصفحات (فقط إن تحققت منها)'],
    ['university','الجامعة (للرسائل والمحاضرات)'],['faculty','الكلية'],['specialty','التخصص'],
    ['event','الملتقى العلمي'],['institution','المؤسسة'],['lawNumber','رقم القانون/المرسوم/القرار'],
    ['date','تاريخ القانون/المقابلة/الوثيقة'],['officialJournal','الجريدة الرسمية'],
    ['site','اسم الموقع'],['url','الرابط'],['accessed','تاريخ الاطلاع']];
  return(<section className="panel"><SectionTitle icon={I.footnote} tone="plum">التهميش والتوثيق الأكاديمي — جامعات الجزائر</SectionTitle>
    <p className="muted">اختر نظام التوثيق حسب جامعتك وكليتك وتخصصك وتعليمات أستاذك. لا يُنسب أي نظام إلى جامعة دون دليل رسمي منها؛ الأولوية عند التعارض لدليل الجامعة والقسم وتعليمات الأستاذ. لا تُخترع أسماء أو كتب أو صفحات أبدًا.</p>
    <div className="form-grid">
      <Field label="الدولة"><input value={ctx.country} onChange={e=>setC('country',e.target.value)}/></Field>
      <Field label="الجامعة"><select aria-label="الجامعة" value={ctx.university} onChange={e=>setCitationUniversity(e.target.value)}>
        {UNIVERSITIES.map(u=><option key={u} value={u}>{u}</option>)}</select></Field>
      <Field label="الكلية"><select aria-label="الكلية" value={ctx.faculty} onChange={e=>setCitationFaculty(e.target.value)}>
        {citationFaculties.map(f=><option key={f} value={f}>{f}</option>)}</select></Field>
      <Field label="القسم"><select aria-label="القسم" value={ctx.department} onChange={e=>setC('department',e.target.value)}>
        {citationDepartments.map(d=><option key={d} value={d}>{d}</option>)}</select></Field>
      <Field label="التخصص"><select value={ctx.specialty} onChange={e=>setC('specialty',e.target.value)}>
        {SPECIALTIES.map(s=><option key={s}>{s}</option>)}</select></Field>
      <Field label="نظام التوثيق"><select value={ctx.system} onChange={e=>setC('system',e.target.value)}>
        {CITATION_STYLES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></Field>
      <Field label="نوع المصدر"><select value={ref.sourceType} onChange={e=>setR('sourceType',e.target.value)}>
        {SOURCE_TYPES.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</select></Field>
      <Field label="رقم صفحة الاقتباس"><input value={page} onChange={e=>setPage(e.target.value)} placeholder="فقط إن تحققت منه"/></Field>
    </div>
    <SectionTitle level={3} icon={I.edit} tone="navy">بيانات المرجع</SectionTitle>
    <div className="form-grid">{fields.map(([k,l])=>(
      <Field key={k} label={l}><input value={ref[k]} onChange={e=>setR(k,e.target.value)}/></Field>))}</div>
    {built.missing.length>0&&<div className="notice"><Icon d={I.alert} s={18}/><span>معلومات ناقصة: {built.missing.join('، ')} — حُذفت من الصيغة ولم تُخترع.</span></div>}
    <div className="grid">
      <div className="card static"><IconTile d={I.quote} tone="teal"/><b>الإحالة داخل النص</b>
        <small dir="auto">{built.inText||'رقم مرتفع في النص يقابله الهامش أسفل الصفحة'}</small>
        {built.inText&&<button onClick={()=>copy(built.inText)}><Icon d={I.clipboard} s={15}/> نسخ</button>}</div>
      <div className="card static"><IconTile d={I.footnote} tone="gold"/><b>الحاشية السفلية</b>
        <small dir="auto">{built.note||'هذا النظام لا يستعمل حواشي سفلية'}</small>
        {built.note&&<button onClick={()=>copy(built.note)}><Icon d={I.clipboard} s={15}/> نسخ التهميش</button>}</div>
      <div className="card static"><IconTile d={I.book} tone="plum"/><b>المرجع النهائي</b>
        <small dir="auto">{built.bibliography}</small>
        <button onClick={()=>copy(built.bibliography)}><Icon d={I.clipboard} s={15}/> نسخ المرجع</button></div>
    </div>
    <Field label="تعديل التهميش يدويًا"><textarea rows={2} value={manual} onChange={e=>setManual(e.target.value)}
      placeholder={built.note||built.bibliography}/></Field>
    <div className="actions">
      <button className="primary" onClick={()=>{
        if(!ref.title.trim()){notify('اكتب عنوان المصدر أولًا');return;}
        if(dups.length&&library.some(r=>(r.title||'').toLowerCase()===ref.title.trim().toLowerCase())){
          notify('تنبيه: مرجع بنفس العنوان موجود في مكتبتك (مكرر محتمل)');}
        setLibrary([{...ref,id:'lib'+Date.now(),manualNote:manual,system:ctx.system,
          universityCtx:ctx.university,specialtyCtx:ctx.specialty},...library]);
        notify('حُفظ في مكتبة مراجعك');}}><Icon d={I.save} s={16}/> حفظ في مكتبة مراجعي</button>
      <button onClick={()=>{const ar=(ARABIC_BOOKS[ctx.specialty]||[])[0];
        if(ar){setRef({...ref,...ar,sourceType:'book'});notify('مثال: كتاب عربي حسب تخصصك — عدّله أو احفظه');}}}>
        <Icon d={I.book} s={16}/> مثال كتاب عربي حسب التخصص</button>
    </div>
    <SectionTitle level={3} icon={I.lib} tone="plum">مكتبة مراجعي ({library.length})</SectionTitle>
    <div className="row"><input value={libQ} onChange={e=>setLibQ(e.target.value)} placeholder="ابحث في مراجعك..."/>
      <select value={libType} onChange={e=>setLibType(e.target.value)} style={{width:'auto'}}>
        <option>الكل</option>{SOURCE_TYPES.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</select>
      <select value={order} onChange={e=>setOrder(e.target.value)} style={{width:'auto'}}>
        <option value="alpha">ترتيب أبجدي</option><option value="appearance">حسب الإضافة/الظهور</option></select>
      <button onClick={()=>{const text=shown.map((r,i)=>`${i+1}. ${buildCitation(r,ctx.system).bibliography}`).join('\n');
        const blob=new Blob([text],{type:'text/plain;charset=utf-8'});const a=document.createElement('a');
        a.href=URL.createObjectURL(blob);a.download='قائمة-المراجع.txt';a.click();}}>
        <Icon d={I.down} s={15}/> تصدير قائمة المراجع</button></div>
    {dups.length>0&&<div className="notice"><Icon d={I.alert} s={18}/><span>مراجع مكررة مكتشفة: {dups.length} — راجعها واحذف التكرار.</span></div>}
    <ul className="refs">{shown.map(r=>(<li key={r.id}>
      <span className="badge badge-origin">{SOURCE_TYPES.find(t=>t.id===r.sourceType)?.label||r.sourceType}</span>
      <span className={'badge '+(verificationDegree(r).passed>=3?'ok':'warn')}>{verificationDegree(r).label}</span>
      <span dir="auto">{buildCitation(r,ctx.system).bibliography}</span>
      <button onClick={()=>setRef({...ref,...r})}><Icon d={I.edit} s={14}/> تعديل/إعادة استعمال</button>
      <button aria-label="حذف المرجع" onClick={()=>setLibrary(library.filter(x=>x.id!==r.id))}><Icon d={I.trash} s={15}/></button>
    </li>))}</ul>
    {!library.length&&<p className="muted">مكتبتك فارغة — أنشئ تهميشًا واحفظه، وأعد استعماله في أكثر من موضع.</p>}
    <SectionTitle level={3} icon={I.shieldCheck} tone="teal">التحقق الذكي من آخر بحث</SectionTitle>
    {audit?(audit.ok?<p className="muted">لا مشاكل: {audit.refsCount} مراجع و{audit.citationsCount} إحالة متطابقة، بلا مكرر ولا اقتباس بلا مصدر.</p>
      :<ul className="help">{audit.issues.slice(0,15).map((i,idx)=>(<li key={idx}>{i.text}</li>))}</ul>)
      :<p className="muted">أنشئ بحثًا أولًا ليُدقَّق تنسيقه وإحالاته ومراجعه وروابطه هنا.</p>}
    <SectionTitle level={3} icon={I.book} tone="rust">كتب عربية حسب تخصصك: {ctx.specialty}</SectionTitle>
    <div className="grid">{(ARABIC_BOOKS[ctx.specialty]||[]).map((b,i)=>(
      <button key={i} className="card" onClick={()=>setRef({...ref,...b,sourceType:'book'})}>
        <IconTile d={I.book} tone={b.origin==='dz'?'teal':'rust'}/><b>{b.title}</b>
        <small>{b.author} · {b.publisher}، {b.place}، {b.year} {b.origin==='dz'?'· جزائري':'· عربي'}</small></button>))}
      {!(ARABIC_BOOKS[ctx.specialty]||[]).length&&<p className="muted">لا بنك كتب عربية لهذا التخصص بعد — المراجع الحقيقية تُجلب من Crossref/OpenAlex وASJP.</p>}</div>
  </section>);
}
function Universities({custom,notify}){
  const [q,setQ]=useState('');const [open,setOpen]=useState('');
  const [guides,setGuides]=useState(()=>load('dzr_uni_guides',{}));
  useEffect(()=>save('dzr_uni_guides',guides),[guides]);
  const all=[...UNIVERSITIES,...custom.universities];
  const filtered=all.filter(u=>u.includes(q));
  const uploadGuide=async(uni,file)=>{
    if(!file)return;
    try{const {text}=await extractPdfText(file);
      const rules=extractGuideRules(text);
      setGuides(g=>({...g,[uni]:{file:file.name,rules,approved:false,at:new Date().toISOString()}}));
      notify('استُخرجت قواعد مقترحة من الدليل — راجعها واعتمدها يدويًا');
    }catch(e){notify('تعذر قراءة PDF الدليل — قد يكون ممسوحًا بلا نص');}
  };
  return(<section className="panel"><SectionTitle icon={I.uni} tone="navy">الجامعات الجزائرية وكلياتها ({filtered.length})</SectionTitle>
    <p className="muted">كل جامعة بكلياتها. لا يُنسب نظام توثيق إلى أي جامعة دون دليل رسمي منها: ارفع دليل جامعتك PDF، تُستخرج قواعده المقترحة، وتراجعها وتعتمدها بنفسك قبل تطبيقها.</p>
    <div className="row"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="ابحث عن جامعة: المسيلة، الجزائر 3، سطيف..."/></div>
    <div className="grid">{filtered.map((u,idx)=>{
      const g=guides[u];
      return(<div key={u} className="card static">
        <div className="uni-emblem">{u.replace(/^جامعة\s*/,'').replace(/^المركز الجامعي\s*/,'').split(/\s+/).slice(0,2).map(w=>w[0]).join(' ')}</div>
        <b>{u}</b>
        <small>{facultiesOf(u).length} كلية{g?(g.approved?' · دليل توثيق معتمد منك':' · دليل مرفوع بانتظار مراجعتك'):' · لا دليل توثيق رسمي مرفوع'}</small>
        <div className="actions">
          <button onClick={()=>setOpen(open===u?'':u)}><Icon d={I.uni} s={15}/>{open===u?'إخفاء الكليات':'كليات الجامعة'}</button>
          <label className="btn"><Icon d={I.upload} s={15}/> رفع دليل التوثيق PDF
            <input type="file" accept="application/pdf" hidden onChange={e=>uploadGuide(u,e.target.files[0])}/></label>
        </div>
        {open===u&&<ul className="help">{facultiesOf(u).map(f=>(<li key={f}><b>{f}</b>
          {departmentsOf(f).length>0&&<div className="muted">{departmentsOf(f).join(' · ')}</div>}</li>))}</ul>}
        {g&&<div>
          <small>الدليل: {g.file}</small>
          {g.rules.length?<ul className="help">{g.rules.map((r,i)=>(<li key={i}>{r.label}{r.evidence?' ('+r.evidence+')':''}</li>))}</ul>
            :<p className="muted">لم تُرصد قواعد توثيق صريحة في نص الدليل.</p>}
          {!g.approved&&<button className="primary" onClick={()=>{setGuides(x=>({...x,[u]:{...g,approved:true}}));
            notify('اعتمدت دليل '+u+' بعد مراجعتك');}}><Icon d={I.check} s={15}/> راجعت القواعد وأعتمدها</button>}
        </div>}
      </div>);})}</div>
  </section>);
}

function VoiceButton({onText,notify}){
  const [listening,setListening]=useState(false);
  const start=()=>{
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){notify('المتصفح لا يدعم الإملاء الصوتي — جرّب Chrome');return;}
    const rec=new SR();rec.lang='ar-DZ';rec.interimResults=false;
    rec.onresult=e=>{const t=e.results[0][0].transcript;onText(t);notify('سمعتك: '+t);};
    rec.onend=()=>setListening(false);rec.onerror=()=>{setListening(false);notify('تعذر الإملاء الصوتي');};
    setListening(true);rec.start();
  };
  return <button onClick={start} disabled={listening}><Icon d={I.mic} s={17}/>{listening?'جارٍ الاستماع...':'إملاء صوتي'}</button>;
}
function ResearchTools({r,setR,notify}){
  const [sim,setSim]=useState(null);
  const [transLang,setTransLang]=useState('fr');const [transOut,setTransOut]=useState('');const [busy,setBusy]=useState('');
  const [tableText,setTableText]=useState('العنصر,القيمة\nمثال أول,40\nمثال ثان,65\nمثال ثالث,25');
  const [questions,setQuestions]=useState(()=>load('dzr_survey_q_'+r.id,[
    {id:'q1',text:'ما مدى رضاك عن الموضوع المدروس؟',type:'scale',options:[]},
    {id:'q2',text:'هل تستعمل الخدمة المدروسة؟',type:'choice',options:['نعم','لا','أحيانًا']}]));
  const [responses,setResponses]=useState(()=>load('dzr_survey_r_'+r.id,[]));
  const [answer,setAnswer]=useState({});
  useEffect(()=>save('dzr_survey_q_'+r.id,questions),[questions]);
  useEffect(()=>save('dzr_survey_r_'+r.id,responses),[responses]);
  const [proof,setProof]=useState(null);
  const [defense,setDefense]=useState(null);
  const rows=parseTableData(tableText);const bars=chartBars(rows);
  const appendToLastMatlab=text=>setR(x=>{const plan=x.plan.map((b,bi)=>bi!==x.plan.length-1?b:
    {...b,matalib:b.matalib.map((m,mi)=>mi!==b.matalib.length-1?m:{...m,content:m.content+'\n\n'+text})});
    return {...x,plan};});
  const translate=async()=>{
    setBusy('trans');
    try{
      const head=transLang==='fr'?'Introduction':'Introduction';
      const intro=await translateText(r.intro,'ar',transLang);
      const concl=await translateText(r.conclusion.split('\n')[0],'ar',transLang);
      setTransOut(head+'\n'+intro+'\n\n'+(transLang==='fr'?'Conclusion':'Conclusion')+'\n'+concl);
    }catch(e){notify('الترجمة الآلية غير متاحة الآن (إنترنت/خدمة) — العناوين مترجمة في التصدير');}
    setBusy('');
  };
  const proofread=async()=>{
    const local=proofreadLocal(r.intro);
    let api=[];
    try{api=await proofreadApi(r.intro,'ar');}catch(e){}
    setProof({local,api});
  };
  return(<div>
    <SectionTitle level={3} icon={I.wand} tone="gold">أدوات البحث الذكية</SectionTitle>
    <div className="actions">
      <button onClick={()=>setSim(similarityReport(r))}><Icon d={I.search} s={16}/> كشف التشابه والتكرار</button>
      <button onClick={()=>setDefense(defenseQuestions(r))}><Icon d={I.help} s={16}/> أسئلة المناقشة المتوقعة</button>
      <button onClick={proofread}><Icon d={I.check} s={16}/> تصحيح لغوي للمقدمة</button>
      <select value={transLang} onChange={e=>setTransLang(e.target.value)} style={{width:'auto'}}>
        <option value="fr">ترجمة إلى الفرنسية</option><option value="en">ترجمة إلى الإنجليزية</option></select>
      <button onClick={translate} disabled={busy==='trans'}><Icon d={I.languages} s={16}/> {busy==='trans'?'جارٍ الترجمة...':'ترجمة المقدمة والخاتمة'}</button>
    </div>
    {sim&&<div className="notice"><Icon d={I.info} s={18}/><span>
      نسبة التشابه الداخلي: <b>{sim.percent}%</b> عبر {sim.paragraphs} فقرة ({sim.totalWords} كلمة).
      {sim.pairs.length?sim.pairs.slice(0,6).map((p,i)=><div key={i}>تشابه {p.similarity}% بين «{p.a}» و«{p.b}»</div>)
        :' لا فقرات متكررة بدرجة ملحوظة.'}
      <div className="muted">فحص داخلي لبحثك فقط، لا يقارن بقواعد بيانات خارجية.</div></span></div>}
    {proof&&<div className="notice"><Icon d={I.check} s={18}/><span>
      تصحيح محلي: {proof.local.fixes.length?'طُبقت إصلاحات: '+proof.local.fixes.join('، '):'لا أخطاء شائعة رُصدت محليًا.'}
      {proof.api.length?proof.api.slice(0,8).map((m,i)=><div key={i}>{m.message} — «{m.context}»{m.replacements.length?' ← '+m.replacements.join(' / '):''}</div>)
        :' (LanguageTool: لا ملاحظات أو الخدمة غير متاحة)'}
      <div className="actions"><button onClick={()=>{setR(x=>({...x,intro:proof.local.text}));notify('طُبق التصحيح المحلي على المقدمة');}}>تطبيق التصحيح المحلي</button></div>
    </span></div>}
    {transOut&&<Field label="الترجمة (راجعها قبل الاعتماد)"><textarea rows={8} value={transOut} onChange={e=>setTransOut(e.target.value)}/></Field>}
    {defense&&<ol className="help">{defense.map((d,i)=>(<li key={i}><b>{d.q}</b><div className="muted">{d.a}</div></li>))}</ol>}
    <SectionTitle level={3} icon={I.chart} tone="teal">جداول ورسوم بيانية</SectionTitle>
    <p className="muted">اكتب بياناتك سطرًا لكل عنصر (العنوان,القيمة)، وسيظهر الرسم، ويمكن إدراج الجدول في آخر مطلب فيظهر في المعاينة وPDF وWord كجدول حقيقي.</p>
    <textarea rows={5} value={tableText} onChange={e=>setTableText(e.target.value)}/>
    <div className="chart">{bars.map((b,i)=>(<div key={i} className="chart-row">
      <span className="chart-label">{b.label}</span>
      <span className="chart-bar" style={{width:b.pct+'%'}}></span><b>{b.value}</b></div>))}</div>
    <div className="actions">
      <button onClick={()=>{appendToLastMatlab(markdownTable(rows));notify('أُدرج الجدول في آخر مطلب');}}><Icon d={I.table} s={16}/> إدراج الجدول في البحث</button>
      <button onClick={()=>{appendToLastMatlab('رسم بياني: '+bars.map(b=>`${b.label} (${b.value})`).join('، ')+'\n\n'+markdownTable(rows));notify('أُدرج الرسم والجدول في آخر مطلب');}}><Icon d={I.chart} s={16}/> إدراج الرسم البياني</button>
    </div>
    <SectionTitle level={3} icon={I.clipboard} tone="plum">استبيان وتحليل النتائج</SectionTitle>
    {questions.map((q,qi)=>(<div key={q.id} className="row">
      <input value={q.text} onChange={e=>setQuestions(questions.map((x,i)=>i===qi?{...x,text:e.target.value}:x))}/>
      <select value={q.type} style={{width:'auto'}} onChange={e=>setQuestions(questions.map((x,i)=>i===qi?{...x,type:e.target.value}:x))}>
        <option value="scale">مقياس 1–5</option><option value="choice">اختيار</option></select>
      {q.type==='choice'&&<input value={(q.options||[]).join('،')} placeholder="خيارات مفصولة بفاصلة"
        onChange={e=>setQuestions(questions.map((x,i)=>i===qi?{...x,options:e.target.value.split(/[،,]/).map(v=>v.trim()).filter(Boolean)}:x))}/>}
    </div>))}
    <div className="actions">
      <button onClick={()=>setQuestions([...questions,{id:'q'+Date.now(),text:'سؤال جديد',type:'scale',options:[]}])}><Icon d={I.plus} s={15}/> سؤال</button>
    </div>
    <div className="form-grid">{questions.map(q=>(<Field key={q.id} label={q.text}>
      {q.type==='scale'
        ?<select value={answer[q.id]||''} onChange={e=>setAnswer({...answer,[q.id]:e.target.value})}>
          <option value="">اختر 1–5</option>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}</option>)}</select>
        :<select value={answer[q.id]||''} onChange={e=>setAnswer({...answer,[q.id]:e.target.value})}>
          <option value="">اختر</option>{(q.options||[]).map(o=><option key={o}>{o}</option>)}</select>}
    </Field>))}</div>
    <div className="actions">
      <button className="primary" onClick={()=>{setResponses([...responses,{id:'r'+Date.now(),answers:answer}]);setAnswer({});notify('أُضيفت إجابة');}}>
        <Icon d={I.plus} s={15}/> إضافة إجابة ({responses.length})</button>
      <label className="btn"><Icon d={I.upload} s={15}/> استيراد إجابات CSV
        <input type="file" accept=".csv,.txt" hidden onChange={e=>{const f=e.target.files[0];if(!f)return;
          f.text().then(t=>{const rs=parseSurveyCsv(t,questions);setResponses([...responses,...rs]);notify('استُوردت '+rs.length+' إجابة');});}}/></label>
      <button onClick={()=>{appendToLastMatlab(surveySummaryText(questions,responses));notify('أُدرج تحليل الاستبيان في آخر مطلب');}}>
        <Icon d={I.chart} s={15}/> إدراج التحليل في البحث</button>
    </div>
    {responses.length>0&&analyzeSurvey(questions,responses).map(q=>(<div key={q.id}>
      <b>{q.text}</b>{q.type==='scale'&&<span className="muted"> — المتوسط {q.average}/5</span>}
      <div className="chart">{q.distribution.map((d,i)=>(<div key={i} className="chart-row">
        <span className="chart-label">{d.label}</span>
        <span className="chart-bar" style={{width:d.pct+'%'}}></span><b>{d.count} ({d.pct}%)</b></div>))}</div>
    </div>))}
    <SectionTitle level={3} icon={I.scale} tone="slate">مقارنة خطتك بخطط الجامعات</SectionTitle>
    <div className="grid">{comparePlan(r.plan).map(c=>(<div key={c.template.id} className="card static">
      <IconTile d={I.layers} tone="slate"/><b>{c.template.label}</b>
      <small>تطابق عدد المباحث: {c.match}%</small>
      <small>{c.template.mabahith.join(' ← ')}</small></div>))}</div>
  </div>);
}
function Tools({researches,open,notify,themeId,setThemeId,dark,setDark,go,moreNav=[]}){
  const [summary,setSummary]=useState('');const [busy,setBusy]=useState(false);
  const [cloud,setCloud]=useState(null);
  const onPdf=async e=>{const f=e.target.files[0];if(!f)return;setBusy(true);
    try{const {text,pages}=await extractPdfText(f);
      setSummary(`ملخص ${f.name} (${pages} صفحة):\n`+summarizeText(text,10));
    }catch(err){notify('تعذر قراءة PDF — قد يكون ممسوحًا ضوئيًا بلا نص');}
    setBusy(false);};
  return(<section className="panel"><SectionTitle icon={I.wand} tone="gold">الأدوات وكل الأقسام</SectionTitle>
    <div className="grid">{moreNav.map(([v,t,ic,tone])=>(
      <button key={v} className="card" onClick={()=>go(v)}><IconTile d={ic} tone={tone}/><b>{t}</b></button>))}</div>
    <SectionTitle level={3} icon={I.sparkles} tone="teal">أدوات سريعة</SectionTitle>
    <div className="grid">
      <div className="card static"><IconTile d={I.graduation} tone="plum"/><b>مذكرة تخرج ليسانس/ماستر</b>
        <small>اخترها من نوع البحث عند الإنشاء: قالب كامل 40/70 صفحة بمباحث ومطالب.</small></div>
      <div className="card static"><IconTile d={I.presentation} tone="navy"/><b>عرض تقديمي PowerPoint</b>
        <small>من محرر أي بحث: شرائح الإشكالية والفرضيات والمباحث والنتائج والمراجع.</small></div>
      <div className="card static"><IconTile d={I.mic} tone="teal"/><b>بحث صوتي</b>
        <small>املِ موضوع بحثك بصوتك من شاشة بحث جديد.</small></div>
      <div className="card static"><IconTile d={I.share} tone="gold"/><b>مشاركة برابط</b>
        <small>شارك بحثك مع أستاذك المشرف برابط يفتحه مباشرة في المحرر.</small></div>
    </div>
    <SectionTitle level={3} icon={I.file} tone="rust">تلخيص PDF</SectionTitle>
    <label className="btn"><Icon d={I.upload} s={16}/> {busy?'جارٍ قراءة PDF...':'ارفع ملف PDF للتلخيص'}
      <input type="file" accept="application/pdf" hidden onChange={onPdf}/></label>
    {summary&&<Field label="الملخص الاستخراجي"><textarea rows={8} value={summary} onChange={e=>setSummary(e.target.value)}/></Field>}
    <SectionTitle level={3} icon={I.palette} tone="plum">الوضع الليلي والألوان الجامعية</SectionTitle>
    <div className="actions">
      <button onClick={()=>setDark(!dark)}><Icon d={dark?I.sun:I.moon} s={16}/>{dark?'الوضع النهاري':'الوضع الليلي'}</button>
      {THEMES.map(t=>(<button key={t.id} className={themeId===t.id?'primary':''} onClick={()=>setThemeId(t.id)}>
        <span className="swatch" style={{background:t.accent}}></span>{t.label}</button>))}
    </div>
    <SectionTitle level={3} icon={I.cloud} tone="navy">الحفظ السحابي</SectionTitle>
    <p className="muted">احفظ بحوثك سحابيًا من محرر البحث، واسترجعها هنا برمز جهازك: <b>{deviceId()}</b></p>
    <div className="actions"><button onClick={async()=>{try{const rows=await cloudLoadResearches(deviceId());
      setCloud(rows);notify('وُجد '+rows.length+' بحث سحابي');}
      catch(e){notify('الحفظ السحابي غير مفعّل بعد على الخادم — بحوثك محفوظة على جهازك');}}}>
      <Icon d={I.cloud} s={16}/> استرجاع بحوثي السحابية</button></div>
    {cloud&&cloud.map(row=>(<div key={row.id} className="row"><IconTile d={I.file} tone="navy" size="sm"/>
      <span style={{flex:1}}>{row.title}</span>
      <button onClick={()=>open(row.data)}>فتح</button></div>))}
    <SectionTitle level={3} icon={I.book} tone="teal">مراجع ASJP الجزائرية مباشرة</SectionTitle>
    <div className="actions">{asjpSearchLinks('').map(l=>(
      <a key={l.url} className="btn" href={l.url} target="_blank" rel="noreferrer"><Icon d={I.external} s={15}/> {l.label}</a>))}</div>
  </section>);
}
function Posts({profile,notify}){
  const [posts,setPosts]=useState(()=>load('dzr_posts_local',[]));
  const [cloudOk,setCloudOk]=useState(false);
  const [title,setTitle]=useState('');const [body,setBody]=useState('');const [category,setCategory]=useState('بحث');
  useEffect(()=>{cloudPosts().then(rows=>{setPosts(rows);setCloudOk(true);}).catch(()=>setCloudOk(false));},[]);
  const publish=async()=>{
    if(!title.trim()||!body.trim()){notify('اكتب عنوان المنشور ونصه');return;}
    const post={author:profile.name||'طالب جزائري',title:title.trim(),body:body.trim(),category};
    try{const saved=await cloudPublishPost(post);setPosts([saved[0]||post,...posts]);setCloudOk(true);notify('نُشر منشورك للطلبة');}
    catch(e){const local={...post,id:'local'+Date.now(),created_at:new Date().toISOString()};
      const next=[local,...posts];setPosts(next);save('dzr_posts_local',next);
      notify('المنشورات السحابية غير مفعّلة بعد — حُفظ منشورك على جهازك');}
    setTitle('');setBody('');
  };
  return(<section className="panel"><SectionTitle icon={I.users} tone="teal">منشورات الطلبة</SectionTitle>
    {!cloudOk&&<div className="notice"><Icon d={I.info} s={18}/><span>المنشورات تظهر حاليًا من جهازك فقط، وستصبح مشتركة بين الطلبة عند تفعيل جدول المنشورات على الخادم.</span></div>}
    <Field label="عنوان المنشور"><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="مثال: ملخص بحثي حول التسويق الإلكتروني"/></Field>
    <Field label="نص المنشور"><textarea rows={4} value={body} onChange={e=>setBody(e.target.value)}/></Field>
    <div className="row"><select value={category} onChange={e=>setCategory(e.target.value)} style={{width:'auto'}}>
      <option>بحث</option><option>ملخص</option><option>سؤال</option><option>نصيحة مناقشة</option></select>
      <button className="primary" onClick={publish}><Icon d={I.share} s={16}/> نشر</button></div>
    {posts.map(p=>(<div key={p.id} className="card static" style={{marginBottom:10}}>
      <b>{p.title}</b><small>{p.author} · {p.category} · {p.created_at?new Date(p.created_at).toLocaleDateString('ar-DZ'):''}</small>
      <p style={{margin:0,lineHeight:1.9}}>{p.body}</p></div>))}
    {!posts.length&&<p className="muted">لا منشورات بعد — كن أول من ينشر.</p>}
  </section>);
}
function Stats({researches}){
  const st=statsOf(researches);
  const cards=[[I.folder,'بحث محفوظ',st.count,'teal'],[I.file,'صفحة تقريبًا',st.pages,'navy'],
    [I.book,'مرجع حقيقي',st.references,'plum'],[I.footnote,'هامش تهميش',st.footnotes,'gold'],
    [I.edit,'كلمة مكتوبة',st.words,'rust']];
  return(<section className="panel"><SectionTitle icon={I.chart} tone="navy">إحصائياتي</SectionTitle>
    <div className="grid">{cards.map(([ic,label,n,tone])=>(<div key={label} className="card static">
      <IconTile d={ic} tone={tone} size="lg"/><b style={{fontSize:26}}>{n}</b><small>{label}</small></div>))}</div>
    {st.bySpecialty.length>0&&<><SectionTitle level={3} icon={I.spec} tone="rust">بحوثي حسب التخصص</SectionTitle>
    <div className="chart">{st.bySpecialty.map(([k,n])=>(<div key={k} className="chart-row">
      <span className="chart-label">{k}</span>
      <span className="chart-bar" style={{width:(n/Math.max(1,st.count)*100)+'%'}}></span><b>{n}</b></div>))}</div></>}
  </section>);
}
