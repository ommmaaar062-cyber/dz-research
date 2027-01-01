// DZ RESEARCH v2.1.0 — محرك التهميش والتوثيق الأكاديمي للجامعات الجزائرية
// أنظمة عالمية + تقليدي جزائري، بلا اختراع مؤلفين/كتب/صفحات أبدًا:
// ما نقص من البيانات يُحذف من الصيغة ويُعلَّم في التدقيق «معلومة ناقصة».

export const CITATION_SYSTEMS=[
  {id:'traditional',label:'التهميش التقليدي الجزائري (حواشي سفلية)',kind:'footnote',order:'alpha',abbrev:'ar'},
  {id:'apa7',label:'APA 7th Edition',kind:'author-date',order:'alpha'},
  {id:'apa6',label:'APA 6th Edition',kind:'author-date',order:'alpha'},
  {id:'harvard',label:'Harvard (المؤلف–السنة)',kind:'author-date',order:'alpha'},
  {id:'chicago-notes',label:'Chicago — Notes and Bibliography (حواشي)',kind:'footnote',order:'alpha',abbrev:'ibid'},
  {id:'chicago-ad',label:'Chicago — Author-Date',kind:'author-date',order:'alpha'},
  {id:'mla9',label:'MLA 9',kind:'author-page',order:'alpha'},
  {id:'mla8',label:'MLA 8',kind:'author-page',order:'alpha'},
  {id:'iso690-ad',label:'ISO 690 — الأسماء والتواريخ',kind:'author-date',order:'alpha'},
  {id:'iso690-num',label:'ISO 690 — التوثيق بالأرقام',kind:'numeric',order:'appearance'},
  {id:'ieee',label:'IEEE [أرقام]',kind:'numeric',order:'appearance'},
  {id:'vancouver',label:'Vancouver (أرقام)',kind:'numeric',order:'appearance'},
];
const LEGACY={apa:'apa7',chicago:'chicago-notes',mla:'mla9'};
export const normalizeSystem=id=>LEGACY[id]||(CITATION_SYSTEMS.some(s=>s.id===id)?id:'traditional');
export const systemOf=id=>CITATION_SYSTEMS.find(s=>s.id===normalizeSystem(id));
export const isFootnoteSystem=id=>systemOf(id).kind==='footnote';

export const SOURCE_TYPES=[
  {id:'book',label:'كتاب لمؤلف واحد'},{id:'book-multi',label:'كتاب لمؤلفين أو أكثر'},
  {id:'book-translated',label:'كتاب مترجم'},{id:'article',label:'مقال في مجلة علمية'},
  {id:'phd',label:'أطروحة دكتوراه'},{id:'master',label:'مذكرة ماستر'},
  {id:'licence',label:'مذكرة ليسانس'},{id:'lecture',label:'محاضرات جامعية'},
  {id:'conference',label:'مداخلة في ملتقى علمي'},{id:'report',label:'تقرير مؤسسة'},
  {id:'law',label:'قانون أو مرسوم أو قرار وزاري'},{id:'official-journal',label:'جريدة رسمية'},
  {id:'website',label:'موقع إلكتروني'},{id:'stats',label:'تقرير إحصائي'},
  {id:'admin-doc',label:'وثيقة إدارية'},{id:'interview',label:'مقابلة شخصية'},
  {id:'esource',label:'مصدر إلكتروني دون مؤلف'},{id:'nodate',label:'مصدر دون تاريخ نشر'}];
const TYPE_MAP={'كتاب':'book','مقال':'article','موقع إلكتروني':'website','website':'website',
  'أطروحة دكتوراه':'phd','مذكرة ماستر':'master','مذكرة ليسانس':'licence','محاضرات':'lecture',
  'مداخلة':'conference','تقرير':'report','قانون':'law','جريدة رسمية':'official-journal'};
export function sourceTypeOf(ref){
  if(ref.sourceType&&SOURCE_TYPES.some(t=>t.id===ref.sourceType))return ref.sourceType;
  if(TYPE_MAP[ref.type])return TYPE_MAP[ref.type];
  if(ref.journal)return 'article';
  if(ref.url&&!ref.publisher&&!ref.doi)return 'website';
  if(!ref.year)return 'nodate';
  if(!ref.author||ref.author==='غير مذكور')return 'esource';
  return 'book';
}
const hasAr=s=>/[\u0600-\u06FF]/.test(s||'');
export const authorsOf=ref=>String(ref.author||'').split(/\s*&\s*|\s+و(?=[\u0600-\u06FF])|،\s*(?=[A-Z])/).map(s=>s.trim()).filter(a=>a&&a!=='غير مذكور'&&!/^(et al\.?|وآخرون)$/i.test(a));
export function surname(author){
  const a=String(author||'').trim(); if(!a)return '';
  if(a.includes(','))return a.split(',')[0].trim();
  if(hasAr(a))return a; // الاسم العربي يُذكر كاملًا كما هو متعارف في الجامعات الجزائرية
  const parts=a.split(/\s+/); return parts[parts.length-1];
}
function initials(author){
  if(hasAr(author))return author;
  const parts=String(author).trim().split(/\s+/);
  const last=parts.pop();
  return `${last}, ${parts.map(p=>p[0].toUpperCase()+'.').join(' ')}`.trim();
}
const yearOf=(ref,sys)=>ref.year?String(ref.year):(sys.startsWith('apa')?'n.d.':sys.startsWith('mla')?'':'د.ت');
const titleOf=(ref,sys)=> (sys==='traditional'&&ref.titleAr)?`${ref.titleAr} (${ref.title})`:(ref.title||'');
const pagesOf=ref=>ref.pages?String(ref.pages):'';
const doiUrl=ref=>ref.doi?`https://doi.org/${ref.doi}`:(ref.url||'');
const join=(parts,sep=', ')=>parts.filter(p=>p!==undefined&&p!==null&&String(p).trim()!=='').join(sep);
const endDot=s=>s?(s.endsWith('.')?s:s+'.'):'';

// ---------- قائمة المراجع النهائية ----------
export function formatBibliography(ref, systemId='traditional'){
  const sys=normalizeSystem(systemId), type=sourceTypeOf(ref);
  const A=authorsOf(ref), a=ref.author&&ref.author!=='غير مذكور'?ref.author:'';
  const y=yearOf(ref,sys), t=titleOf(ref,sys), pg=pagesOf(ref);
  const pub=ref.publisher||'', place=ref.place||'', journal=ref.journal||'';
  const vol=ref.volume||'', iss=ref.issue||'', ed=ref.edition||'';
  if(sys==='traditional'){
    switch(type){
      case 'article': return endDot(join([a,t,journal,vol&&`المجلد ${vol}`,iss&&`العدد ${iss}`,y,pg&&`ص. ${pg}`],'، '));
      case 'phd': case 'master': case 'licence': {
        const deg=type==='phd'?'أطروحة دكتوراه':type==='master'?'مذكرة ماستر':'مذكرة ليسانس';
        return endDot(join([a,t,deg,ref.specialty,ref.university,ref.faculty,y,pg&&`ص. ${pg}`],'، '));}
      case 'lecture': return endDot(join([a,t,'محاضرات جامعية',ref.module,ref.university,ref.faculty,y],'، '));
      case 'conference': return endDot(join([a,t,ref.event&&`مداخلة في ${ref.event}`,ref.place,y,pg&&`ص. ${pg}`],'، '));
      case 'law': return endDot(join([ref.country||'الجمهورية الجزائرية الديمقراطية الشعبية',
        ref.lawNumber&&`القانون/المرسوم رقم ${ref.lawNumber}`,ref.date,t,
        ref.officialJournal&&`الجريدة الرسمية${ref.officialJournal}`,iss&&`العدد ${iss}`,pg&&`ص. ${pg}`],'، '));
      case 'official-journal': return endDot(join([t||'الجريدة الرسمية للجمهورية الجزائرية',iss&&`العدد ${iss}`,ref.date||y,pg&&`ص. ${pg}`],'، '));
      case 'website': case 'esource': return endDot(join([a,t,ref.site,ref.url,
        `تاريخ الاطلاع: ${ref.accessed||today()}`],'، '));
      case 'interview': return endDot(join([a,t&&`مقابلة شخصية حول ${t}`,ref.place,ref.date||y],'، '));
      case 'report': case 'stats': case 'admin-doc':
        return endDot(join([a||ref.institution,t,ref.institution&&a?ref.institution:'',place,y,pg&&`ص. ${pg}`],'، '));
      default: return endDot(join([a,t,ed&&`الطبعة ${ed}`,ref.translator&&`ترجمة: ${ref.translator}`,pub,place,y,pg&&`ص. ${pg}`],'، '));
    }
  }
  const authAPA=A.length?A.map(initials).join(A.length>1?', & ':''):'';
  const authPlain=A.join(A.length>1?' and ':'');
  if(sys==='apa7'||sys==='apa6'){
    const head=authAPA?`${authAPA} (${y}).`:`${t} (${y}).`;
    if(type==='article')return endDot(join([head,authAPA?endDot(t):'',`${journal}${vol?`, ${vol}`:''}${iss?`(${iss})`:''}${pg?`, ${pg}`:''}`,doiUrl(ref)],' '));
    if(type==='website'||type==='esource')return endDot(join([head,authAPA?endDot(t):'',ref.site,ref.url],' '));
    if(['phd','master','licence'].includes(type))return endDot(join([head,authAPA?t:'',
      `[${type==='phd'?'Doctoral dissertation':type==='master'?"Master's thesis":"Bachelor's thesis"}, ${ref.university||''}]`],' '));
    if(type==='law'||type==='official-journal')return endDot(join([head,t,ref.officialJournal,iss&&`(${iss})`,pg],' '));
    return endDot(join([head,authAPA?endDot(t):'',ed&&`(${ed} ed.)`,pub,sys==='apa6'&&place?place:'',doiUrl(ref)],' '));
  }
  if(sys==='harvard'){
    if(type==='article')return endDot(join([`${authPlain} (${y}) '${t}'`,journal,vol&&`${vol}${iss?`(${iss})`:''}`,pg&&`pp. ${pg}`]));
    if(type==='website'||type==='esource')return endDot(join([`${a||ref.site} (${y}) ${t}`,ref.site,ref.url&&`Available at: ${ref.url}`,`Accessed: ${ref.accessed||today()}`]));
    if(['phd','master','licence'].includes(type))return endDot(join([`${authPlain} (${y}) ${t}`,type==='phd'?'PhD thesis':type==='master'?"Master's dissertation":"Bachelor's dissertation",ref.university]));
    return endDot(join([`${authPlain} (${y}) ${t}`,ed&&`${ed} edn`,place&&pub?`${place}: ${pub}`:pub]));
  }
  if(sys==='chicago-notes'){
    if(type==='article')return endDot(join([`${authPlain}. "${t}."`,journal,vol,iss&&`no. ${iss}`,`(${y})`,pg&&`${pg}`]));
    if(type==='website'||type==='esource')return endDot(join([a&&`${a}.`,t&&`"${t}."`,ref.site,ref.url,`Accessed ${ref.accessed||today()}`],' '));
    if(['phd','master','licence'].includes(type))return endDot(join([`${authPlain}. "${t}."`,type==='phd'?'PhD diss.':type==='master'?"Master's thesis":"Bachelor's thesis",ref.university,y]));
    return endDot(join([`${authPlain}. ${t}.`,ed&&`${ed} ed.`,place&&pub?`${place}: ${pub}`:pub,y],' '));
  }
  if(sys==='chicago-ad'){
    if(type==='article')return endDot(join([`${authPlain}. ${y}. "${t}."`,journal,vol,iss&&`(${iss})`,pg&&`: ${pg}`],' '));
    if(type==='website'||type==='esource')return endDot(join([a?`${a}. ${y}.`:`${t}. ${y}.`,a?`"${t}."`:'',ref.site,ref.url],' '));
    return endDot(join([`${authPlain}. ${y}. ${t}.`,ed&&`${ed} ed.`,place&&pub?`${place}: ${pub}`:pub],' '));
  }
  if(sys==='mla9'||sys==='mla8'){
    const head=A.length>2?`${surname(A[0])}, et al.`:(A.length===2?`${surname(A[0])}, and ${A[1]}`:(A[0]?initials(A[0]):''));
    if(type==='article')return endDot(join([`${head} "${t}."`,journal,vol&&`vol. ${vol}`,iss&&`no. ${iss}`,y,pg&&`pp. ${pg}`,doiUrl(ref)]));
    if(type==='website'||type==='esource')return endDot(join([head&&`${head}`,`"${t}."`,ref.site,y,ref.url,`Accessed ${ref.accessed||today()}`]));
    return endDot(join([`${head} ${t}.`,ed&&`${ed} ed.`,pub,y]));
  }
  if(sys==='iso690-ad'||sys==='iso690-num'){
    const head=A.map(x=>surname(x).toUpperCase()).join('; ');
    if(type==='article')return endDot(join([head,y,t,journal,vol&&`vol. ${vol}`,iss&&`no. ${iss}`,pg&&`pp. ${pg}`,ref.doi&&`DOI: ${ref.doi}`]));
    if(type==='website'||type==='esource')return endDot(join([head||ref.site,y,t,ref.site,ref.url,`[accessed ${ref.accessed||today()}]`]));
    return endDot(join([head,y,t,ed&&`${ed} ed.`,place&&pub?`${place}: ${pub}`:pub]));
  }
  if(sys==='ieee'){
    const init=A.map(x=>hasAr(x)?x:`${x.split(/\s+/).slice(0,-1).map(p=>p[0]+'.').join(' ')} ${surname(x)}`).join(', ');
    if(type==='article')return endDot(join([init,`"${t},"`,journal,vol&&`vol. ${vol}`,iss&&`no. ${iss}`,pg&&`pp. ${pg}`,y]));
    if(type==='website'||type==='esource')return endDot(join([init,`"${t},"`,ref.site,y,ref.url]));
    if(type==='conference')return endDot(join([init,`"${t},"`,ref.event,place,y,pg&&`pp. ${pg}`]));
    return endDot(join([init,`${t}.`,ed&&`${ed} ed.`,place&&pub?`${place}: ${pub}`:pub,y]));
  }
  if(sys==='vancouver'){
    const auth=A.map(x=>hasAr(x)?x:`${surname(x)} ${x.split(/\s+/).slice(0,-1).map(p=>p[0]).join('')}`).join(', ');
    if(type==='article')return endDot(join([auth,t,journal,`${y}${vol?`;${vol}`:''}${iss?`(${iss})`:''}${pg?`:${pg}`:''}`],'. '));
    if(type==='website'||type==='esource')return endDot(join([auth||ref.site,t,ref.site,y,ref.url,`cited ${ref.accessed||today()}`],'. '));
    return endDot(join([auth,t,ed&&`${ed} ed.`,place&&pub?`${place}: ${pub}`:pub,y],'. '));
  }
  return endDot(join([a,t,pub,place,y],'، '));
}
function today(){const d=new Date();return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;}

// ---------- الإحالة داخل النص ----------
export function formatInText(ref, systemId='traditional', page='', index=1){
  const sys=normalizeSystem(systemId), A=authorsOf(ref), y=yearOf(ref,sys);
  const pg=page||ref.pages||'';
  const names=A.map(surname);
  switch(sys){
    case 'apa7': case 'apa6': {
      const who=!names.length?(ref.title||'').slice(0,40)
        :names.length===1?names[0]:names.length===2?`${names[0]} & ${names[1]}`
        :(sys==='apa7'||names.length>5)?`${names[0]} et al.`:names.join(', ').replace(/,([^,]*)$/,', &$1');
      return `(${who}, ${y}${pg?`, p. ${pg}`:''})`;}
    case 'harvard': {
      const who=!names.length?(ref.title||'').slice(0,40):names.length>2?`${names[0]} et al.`:names.join(' & ');
      return `(${who}, ${y}${pg?`, p. ${pg}`:''})`;}
    case 'chicago-ad': {
      const who=!names.length?(ref.title||'').slice(0,40):names.length>3?`${names[0]} et al.`:names.join(' and ');
      return `(${who} ${y}${pg?`, ${pg}`:''})`;}
    case 'mla9': case 'mla8': {
      const who=!names.length?`"${(ref.title||'').slice(0,30)}"`:names.length>2?`${names[0]} et al.`:names.join(' and ');
      return `(${who}${pg?' '+pg:''})`;}
    case 'iso690-ad': return `(${names.length?names.map(n=>n.toUpperCase()).join('; '):(ref.title||'').slice(0,30)}, ${y})`;
    case 'iso690-num': case 'ieee': return `[${index}]`;
    case 'vancouver': return `(${index})`;
    default: return ''; // التقليدي وChicago Notes: رقم مرتفع + حاشية سفلية
  }
}

// ---------- الحاشية السفلية (الأنظمة الحاشية فقط) ----------
export function formatNote(ref, systemId='traditional', {ibid=false,seen=false,page=''}={}){
  const sys=normalizeSystem(systemId);
  const pg=page||ref.pages||'';
  if(sys==='traditional'){
    if(ibid)return `المرجع نفسه${pg?`، ص. ${pg}`:''}.`;
    if(seen)return `${ref.author||''}، المرجع السابق${pg?`، ص. ${pg}`:''}.`;
    const base=formatBibliography({...ref,pages:pg||ref.pages},sys);
    return base;
  }
  if(sys==='chicago-notes'){
    if(ibid)return `Ibid.${pg?`, ${pg}`:''}`;
    const A=authorsOf(ref), type=sourceTypeOf(ref), t=ref.title||'';
    if(seen)return `${A.map(surname).join(' and ')}, ${shortTitle(t)}${pg?`, ${pg}`:''}.`;
    if(type==='article')return endDot(join([`${A.join(' and ')}, "${t},"`,ref.journal,ref.volume,ref.issue&&`no. ${ref.issue}`,`(${ref.year||''})`,pg&&`${pg}`]));
    if(type==='website'||type==='esource')return endDot(join([ref.author&&`${ref.author},`,t&&`"${t},"`,ref.site,ref.url,`accessed ${ref.accessed||today()}`],' '));
    return endDot(join([`${A.join(' and ')}, ${t}`,ref.edition&&`${ref.edition} ed.`,
      (ref.place&&ref.publisher)?`(${ref.place}: ${ref.publisher}, ${ref.year||''})`:`(${ref.year||''})`,pg]));
  }
  return formatBibliography(ref,sys);
}
const shortTitle=t=>String(t||'').split(/\s+/).slice(0,4).join(' ');

// ترتيب قائمة المراجع: أبجدي أو حسب الظهور في البحث
export function orderBibliography(refs, systemId='traditional', appearanceIds=[]){
  const list=[...(refs||[])];
  if(systemOf(systemId).order==='appearance'){
    const rank=id=>{const i=appearanceIds.indexOf(id);return i<0?1e9:i;};
    return list.sort((x,y)=>rank(x.id||x.title)-rank(y.id||y.title));
  }
  return list.sort((x,y)=>(x.author||x.title||'').localeCompare(y.author||y.title||'','ar'));
}
export function buildCitation(ref, systemId='traditional', {page='',index=1,ibid=false,seen=false}={}){
  const sys=normalizeSystem(systemId);
  return {system:sys,inText:formatInText(ref,sys,page,index),
    note:isFootnoteSystem(sys)?formatNote(ref,sys,{ibid,seen,page}):'',
    bibliography:formatBibliography(ref,sys),
    missing:missingFields(ref)};
}

// ---------- إدارة المراجع والتحقق ----------
const REQUIRED={book:['author','title','publisher','year'],'book-multi':['author','title','publisher','year'],
  'book-translated':['author','title','translator','publisher','year'],
  article:['author','title','journal','year'],phd:['author','title','university','year'],
  master:['author','title','university','year'],licence:['author','title','university','year'],
  lecture:['author','title','university'],conference:['author','title','event','year'],
  report:['title','institution','year'],law:['lawNumber','date'],['official-journal']:['issue','date'],
  website:['title','url'],stats:['title','institution','year'],'admin-doc':['title','institution'],
  interview:['author','date'],esource:['title','url'],nodate:['author','title']};
const FIELD_AR={author:'المؤلف',title:'العنوان',publisher:'دار النشر',year:'سنة النشر',journal:'المجلة',
  university:'الجامعة',translator:'المترجم',event:'الملتقى',institution:'المؤسسة',lawNumber:'رقم القانون/المرسوم',
  date:'التاريخ',issue:'العدد',url:'الرابط'};
export function missingFields(ref){
  const req=REQUIRED[sourceTypeOf(ref)]||REQUIRED.book;
  return req.filter(f=>!ref[f]||ref[f]==='غير مذكور').map(f=>FIELD_AR[f]||f);
}
export const refKey=ref=>((ref.doi||'')+'|'+(ref.author||'')+'|'+(ref.title||'')).toLowerCase().replace(/\s+/g,' ').slice(0,120);
export function findDuplicates(refs){
  const seen=new Map(),dups=[];
  (refs||[]).forEach((r,i)=>{const k=refKey(r);
    if(seen.has(k))dups.push({index:i,firstIndex:seen.get(k),title:r.title});else seen.set(k,i);});
  return dups;
}
export function verificationDegree(ref){
  const passed=ref.checksPassed??(ref.verified3?3:ref.verified?2:0);
  return {passed,total:4,label:passed>=3?'متحقق منه ×3':passed===2?'تحقق جزئي':'يحتاج مراجعة'};
}
// تدقيق ذكي: تنسيق، نقص، تطابق إحالات/قائمة، مكرر، اقتباس بلا مصدر، روابط
export function auditCitations(research){
  const refs=research.references||[], fns=research.footnotes||[];
  const issues=[];
  refs.forEach((r,i)=>{
    const miss=missingFields(r);
    if(miss.length)issues.push({kind:'missing',refIndex:i,
      text:`المرجع ${i+1} «${(r.title||'').slice(0,50)}»: معلومات ناقصة (${miss.join('، ')}) — لم تُخترع.`});
    if(r.url&&!/^https?:\/\/[^\s]+\.[^\s]+/.test(r.url))
      issues.push({kind:'link',refIndex:i,text:`المرجع ${i+1}: رابط إلكتروني غير صالح الشكل.`});
    if(!r.verified3&&!r.verified)
      issues.push({kind:'unverified',refIndex:i,text:`المرجع ${i+1}: غير متحقق منه ×3 — لا يُقدَّم كمرجع مؤكد.`});
  });
  findDuplicates(refs).forEach(d=>issues.push({kind:'duplicate',refIndex:d.index,
    text:`مرجع مكرر: «${(d.title||'').slice(0,50)}» يطابق المرجع ${d.firstIndex+1}.`}));
  const citedKeys=new Set(fns.map(f=>f.refKey).filter(Boolean));
  const refIds=new Set(refs.map(r=>r.id||(r.author+'|'+r.title)));
  refs.forEach((r,i)=>{const id=r.id||(r.author+'|'+r.title);
    if(fns.length&&!citedKeys.has(id))issues.push({kind:'uncited-ref',refIndex:i,
      text:`المرجع ${i+1} في القائمة دون إحالة في المتن.`});});
  fns.forEach((f,i)=>{if(f.refKey&&!refIds.has(f.refKey))
    issues.push({kind:'orphan-citation',text:`إحالة ${i+1} في المتن لا يقابلها مرجع في القائمة النهائية.`});});
  // اقتباسات «...» في فقرات المطالب بلا هامش مرسًى في الفقرة نفسها
  const anchored=new Set(fns.map(f=>f.anchor));
  (research.plan||[]).forEach(b=>b.matalib.forEach(m=>{
    (m.content||'').split('\n\n').forEach((p,pi)=>{
      if(/«[^»]{15,}»/.test(p)&&!anchored.has(`matlab:${m.id}:${pi}`))
        issues.push({kind:'quote-no-source',text:`اقتباس في مطلب «${m.title}» دون مصدر موثق في فقراته.`});
    });}));
  return {issues,ok:issues.length===0,refsCount:refs.length,citationsCount:fns.length};
}
// استخراج قواعد مقترحة من نص دليل جامعة (للمراجعة قبل الاعتماد — لا اعتماد تلقائي)
export function extractGuideRules(text){
  const t=String(text||''); const rules=[];
  const systems=[[/APA\s*7/i,'apa7'],[/APA\s*6/i,'apa6'],[/APA/i,'apa7'],[/Harvard/i,'harvard'],
    [/Chicago/i,'chicago-notes'],[/MLA\s*9/i,'mla9'],[/MLA/i,'mla9'],[/ISO\s*690/i,'iso690-ad'],
    [/IEEE/i,'ieee'],[/Vancouver/i,'vancouver'],[/حواشي|تهميش تقليدي|أسفل الصفحة/,'traditional']];
  for(const [re,id] of systems)if(re.test(t)&&!rules.some(r=>r.system===id))
    rules.push({system:id,label:systemOf(id).label,evidence:'ذُكر في نص الدليل'});
  if(/يتجدد|كل صفحة/.test(t))rules.push({numbering:'restart',label:'ترقيم الحواشي يتجدد كل صفحة'});
  if(/متسلسل|مستمر/.test(t))rules.push({numbering:'continuous',label:'ترقيم الحواشي متسلسل'});
  return rules;
}
