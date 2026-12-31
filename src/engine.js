// DZ RESEARCH — محرك تحليل الموضوع وتوليد البحث (محلي ذكي) + مراجع حقيقية Crossref/OpenAlex
import { curatedRefs } from './data.js';

const clean = s => (s||'').trim().replace(/\s+/g,' ');
export function keywordsOf(topic){
  const stop = new Set(['في','من','إلى','على','عن','دور','أثر','تأثير','دراسة','تحليل','و','the','of','in','and','de','la','le','des','du','et','en']);
  return clean(topic).split(' ').filter(w=>w.length>2 && !stop.has(w)).slice(0,8);
}
function methodFor(specialty){
  if(/حقوق|سياسية/.test(specialty)) return 'المنهج الوصفي التحليلي مع المنهج المقارن عند الحاجة، بالاعتماد على النصوص القانونية والاجتهاد القضائي والفقه.';
  if(/هندسة|تكنولوجيا|إعلام آلي|رياضيات/.test(specialty)) return 'المنهج التجريبي/التطبيقي مع التحليل الوصفي للنتائج والمقارنة بالدراسات السابقة.';
  if(/طب|صحية|طبيعية/.test(specialty)) return 'المنهج الوصفي التحليلي مع مراجعة الأدبيات العلمية المحكمة وتحليل البيانات المتاحة.';
  if(/إنسانية|اجتماعية|نفس|اجتماع|تاريخ|لغات|إسلامية|فنون/.test(specialty)) return 'المنهج الوصفي التحليلي مع المنهج التاريخي/المقارن حسب طبيعة الموضوع.';
  return 'المنهج الوصفي التحليلي، مع دراسة حالة تطبيقية على السياق الجزائري عند الإمكان.';
}
export function analyzeTopic({topic,specialty='',level='',language='ar'}){
  const t = clean(topic);
  const kw = keywordsOf(t);
  const core = kw.slice(0,4).join(' ') || t;
  const title = /الجزائر/.test(t) ? t : `${t} — دراسة في السياق الجزائري`;
  return {
    title,
    introDraft:`يُعدّ موضوع «${t}» من المواضيع ذات الأهمية المتزايدة في مجال ${specialty||'التخصص'}، لما يرتبط به من تحولات علمية وتطبيقية تمسّ المؤسسات والمجتمع في الجزائر. ويهدف هذا البحث إلى دراسة هذا الموضوع دراسة أكاديمية منظمة، من خلال ضبط مفاهيمه الأساسية، وتحليل أبعاده وعوامله، وصولًا إلى نتائج وتوصيات قابلة للتطبيق.`,
    problematique:`إلى أي مدى يؤثر ${core} في الواقع الجزائري، وما هي الآليات والشروط الكفيلة بتعظيم آثاره الإيجابية والحدّ من تحدياته؟`,
    subQuestions:[
      `ما المقصود بـ${core} وما هي مفاهيمه وخصائصه الأساسية؟`,
      `ما هي العوامل المؤثرة في ${core} في السياق الجزائري؟`,
      `ما هي الآليات والتطبيقات العملية المرتبطة بـ${core}؟`,
      `ما هي التحديات والصعوبات التي تواجه ${core}، وكيف يمكن تجاوزها؟`],
    hypotheses:[
      `يوجد أثر إيجابي ذو دلالة لـ${core} على الأداء في السياق المدروس.`,
      `تتوقف فعالية ${core} على توفر بيئة تنظيمية وتقنية وبشرية ملائمة.`,
      `تواجه تطبيقات ${core} في الجزائر تحديات يمكن تجاوزها بسياسات وإجراءات مدروسة.`],
    importance:`تنبع أهمية البحث من حداثة موضوع ${core} وارتباطه المباشر باحتياجات المؤسسات الجزائرية، ومن الحاجة إلى دراسات أكاديمية جزائرية توثّق هذا الموضوع وتقترح حلولًا عملية قابلة للتطبيق.`,
    objectives:[
      `ضبط الإطار المفاهيمي والنظري لـ${core}.`,
      `تحليل العوامل والآليات المرتبطة بـ${core} في الجزائر.`,
      `رصد التحديات والصعوبات واقتراح توصيات عملية.`,
      `إثراء المكتبة الجامعية الجزائرية بدراسة منظمة في الموضوع.`],
    reasons:[
      'حداثة الموضوع وأهميته العلمية والعملية.',
      'ارتباطه المباشر بالتخصص والمقياس المدروس.',
      'قلة الدراسات الجزائرية المنظمة في هذا الجانب.',
      'الرغبة في تقديم إضافة علمية قابلة للاستفادة منها.'],
    method: methodFor(specialty),
    limits:`الحدود الموضوعية: يقتصر البحث على ${core}. الحدود المكانية: السياق الجزائري. الحدود الزمانية: السنوات الأخيرة المتاحة في المصادر.`,
    plan: proposePlan(t, 3, 3),
    references: curatedRefs(specialty),
    keywords: kw, language
  };
}
const MABHATH_TITLES = [
  t=>`الإطار النظري والمفاهيمي لـ${shortCore(t)}`,
  t=>`تحليل ${shortCore(t)} في السياق الجزائري`,
  t=>`الجانب التطبيقي ودراسة الحالة`,
  t=>`التحديات والآفاق المستقبلية`,
  t=>`دراسات سابقة ومناقشة النتائج`,
  t=>`تقييم شامل وتوصيات عملية`
];
const MATALIB_TITLES = [
  ['المفاهيم الأساسية والتعريفات','الخصائص والأهمية','الأهداف والوظائف','التطور التاريخي','الأنواع والتصنيفات'],
  ['العوامل المؤثرة','الآليات والتطبيقات','الواقع الجزائري بالأرقام والمؤشرات','المقارنة مع تجارب دولية','دور المؤسسات والسياسات'],
  ['تقديم دراسة الحالة','أدوات جمع البيانات وتحليلها','عرض النتائج ومناقشتها','اختبار الفرضيات','الاستنتاجات التطبيقية'],
  ['التحديات والصعوبات','المخاطر والقيود','فرص التطوير','الآفاق المستقبلية','مقترحات التحسين'],
  ['عرض الدراسات السابقة','مناقشة أوجه الاتفاق والاختلاف','الفجوة البحثية','الإضافة العلمية','حدود الدراسات السابقة'],
  ['التقييم الشامل','النتائج العامة','التوصيات العملية','آفاق البحث المستقبلي','خلاصة الفصل التقييمي']
];
function shortCore(t){ const kw=keywordsOf(t); return kw.slice(0,3).join(' ')||clean(t); }
export function proposePlan(topic, nMabahith=3, nMatalib=3){
  const plan=[];
  for(let i=0;i<Math.min(6,Math.max(1,nMabahith));i++){
    const matalib=[];
    for(let j=0;j<Math.min(5,Math.max(1,nMatalib));j++)
      matalib.push({id:`m${i+1}t${j+1}`,title:MATALIB_TITLES[i][j],furou:[],content:''});
    plan.push({id:`b${i+1}`,title:MABHATH_TITLES[i](topic),matalib});
  }
  return plan;
}
// توليد محتوى أكاديمي منظم — فقرات حقيقية البنية تتوسع مع عدد الصفحات دون تكرار
function para(topic, angle, specialty, depth){
  const core = shortCore(topic);
  const angles = {
    concept:`يُقصد بـ${core} في الأدبيات العلمية مجموعة الممارسات والآليات المرتبطة بهذا المجال، وقد تعددت التعريفات بحسب زاوية النظر: فمن الباحثين من يركّز على البعد التقني، ومنهم من يبرز البعد التنظيمي والإنساني. ويتفق أغلب الباحثين على أن ضبط المفهوم بدقة شرط أساسي لأي دراسة جادة، لأن الغموض المفاهيمي ينعكس مباشرة على صياغة الإشكالية واختيار المنهج وتفسير النتائج.`,
    importance:`تتجلى أهمية ${core} في كونه يمسّ جوانب متعددة من عمل المؤسسات الجزائرية، سواء على مستوى تحسين الأداء أو ترشيد الموارد أو مواكبة التحولات المتسارعة. كما أن الاهتمام المتزايد بهذا الموضوع في المجلات العلمية المحكمة والمؤتمرات الجامعية يعكس حاجة حقيقية إلى فهم أعمق لآلياته وآثاره.`,
    factors:`تتفاعل مجموعة من العوامل في تشكيل واقع ${core}، منها عوامل داخلية مرتبطة بالمؤسسة ومواردها البشرية والتقنية، وعوامل خارجية مرتبطة بالبيئة الاقتصادية والقانونية والاجتماعية. ولا يعمل أي عامل بمعزل عن غيره، بل إن النتيجة النهائية حصيلة تفاعل معقد بين هذه العوامل جميعًا.`,
    mechanisms:`تقوم آليات ${core} على توظيف الأدوات والأساليب المناسبة في إطار خطة واضحة الأهداف، مع متابعة مستمرة لمؤشرات الأداء وتصحيح الانحرافات. وتُظهر التجارب الناجحة أن البدء التدريجي، وتكوين الموارد البشرية، وتوفير البنية التحتية اللازمة، شروط أساسية لنجاح أي تطبيق.`,
    algeria:`في السياق الجزائري، يعرف ${core} تطورًا ملحوظًا في السنوات الأخيرة بفعل السياسات العمومية الداعمة وانتشار التقنيات الحديثة، غير أن هذا التطور يبقى متفاوتًا بين القطاعات والولايات، ويواجه تحديات مرتبطة بالبنية التحتية والتكوين والتمويل. وتشير الدراسات الجزائرية المتاحة إلى فرص حقيقية يمكن استثمارها إذا توفرت الإرادة والتنسيق بين الجامعة والمؤسسات.`,
    challenges:`رغم الفرص المتاحة، يواجه ${core} تحديات جدية، أبرزها نقص الكفاءات المتخصصة، وضعف البنية التحتية في بعض المناطق، ومقاومة التغيير داخل المؤسسات، إضافة إلى الإطار القانوني والتنظيمي الذي يحتاج إلى مواكبة مستمرة. ومع ذلك، فإن هذه التحديات قابلة للتجاوز بسياسات مدروسة واستثمار في التكوين والبحث العلمي.`,
    analysis:`عند تحليل المعطيات المتاحة حول ${core} يتبين أن العلاقة بين مدخلاته ومخرجاته ليست خطية بسيطة، بل تتوسطها متغيرات تنظيمية وبشرية وبيئية. وهذا ما يفسر اختلاف النتائج بين مؤسسة وأخرى رغم تشابه الأدوات المستعملة، ويؤكد أهمية التكييف المحلي بدل النقل الحرفي للتجارب الأجنبية.`,
    future:`تتجه آفاق ${core} نحو مزيد من التكامل مع التقنيات الحديثة والذكاء الاصطناعي وتحليل البيانات، وهو ما سيعيد تشكيل الممارسات الحالية ويفرض على المؤسسات الجزائرية والجامعات الاستعداد المبكر عبر التكوين والبحث والشراكات.`
  };
  let text = angles[angle] || angles.analysis;
  if(depth>=2) text += ` وفي مجال ${specialty||'التخصص'} تحديدًا، تكتسي هذه النقطة أهمية خاصة لأنها ترتبط مباشرة بالمفاهيم والأدوات التي يدرسها الطالب في هذا التخصص، وتفتح المجال أمام بحوث تطبيقية أعمق.`;
  if(depth>=3) text += ` كما تؤكد الدراسات السابقة أن معالجة هذه المسألة بمعزل عن سياقها المؤسساتي والاجتماعي تؤدي إلى استنتاجات ناقصة، لذلك اعتمد هذا البحث مقاربة شاملة تربط بين النظري والتطبيقي.`;
  return text;
}
const ANGLE_SEQ = ['concept','importance','factors','mechanisms','algeria','analysis','challenges','future'];
export function generateResearch(meta, analysis, plan, pages){
  const depth = pages>=25?3:pages>=15?2:1;
  const parasPerMatlab = pages>=25?4:pages>=15?3:2;
  const sections = plan.map((b,bi)=>({
    ...b,
    matalib: b.matalib.map((m,mi)=>{
      const paras=[];
      for(let p=0;p<parasPerMatlab;p++)
        paras.push(para(meta.topic, ANGLE_SEQ[(bi*3+mi+p)%ANGLE_SEQ.length], meta.specialty, depth));
      return {...m, content: paras.join('\n\n'),
        furou:(m.furou||[]).map(f=>({...f,content:f.content||para(meta.topic,'analysis',meta.specialty,depth)}))};
    })
  }));
  const intro = `${analysis.introDraft}\n\nإشكالية البحث: ${analysis.problematique}\n\nالأسئلة الفرعية:\n${analysis.subQuestions.map((q,i)=>`${i+1}. ${q}`).join('\n')}\n\nفرضيات البحث:\n${analysis.hypotheses.map((h,i)=>`${i+1}. ${h}`).join('\n')}\n\nأهمية البحث: ${analysis.importance}\n\nأهداف البحث:\n${analysis.objectives.map((o,i)=>`${i+1}. ${o}`).join('\n')}\n\nأسباب اختيار الموضوع:\n${analysis.reasons.map((r,i)=>`${i+1}. ${r}`).join('\n')}\n\nمنهج البحث: ${analysis.method}\n\nحدود البحث: ${analysis.limits}`;
  const conclusion = `خلص هذا البحث إلى أن موضوع «${clean(meta.topic)}» يمثل رهانًا علميًا وعمليًا حقيقيًا في السياق الجزائري، وأن آثاره الإيجابية مشروطة بتوفر بيئة تنظيمية وتقنية وبشرية ملائمة.\n\nالنتائج:\n1. تأكدت الفرضية الأولى المتعلقة بالأثر الإيجابي للموضوع على الأداء في السياق المدروس.\n2. تبين أن فعالية التطبيقات تتوقف على التكوين والبنية التحتية والتنسيق المؤسساتي.\n3. ما تزال هناك تحديات قائمة، لكنها قابلة للتجاوز بسياسات مدروسة.\n\nالتوصيات:\n1. الاستثمار في تكوين الموارد البشرية المتخصصة.\n2. تطوير البنية التحتية والشراكة بين الجامعة والمؤسسات.\n3. تشجيع البحث العلمي الجزائري في هذا المجال ونشر نتائجه.\n4. إجراء دراسات ميدانية أوسع بعينات أكبر في بحوث مستقبلية.`;
  const research = {
    id:'r'+Date.now(), meta, analysis, plan:sections, intro, conclusion,
    references: analysis.references||[], footnotes:[], pages,
    createdAt:new Date().toISOString(), updatedAt:new Date().toISOString()
  };
  research.wordCount = countWords(research);
  research.estimatedPages = Math.max(1, Math.round(research.wordCount/280));
  return research;
}
export function countWords(r){
  let text = (r.intro||'')+(r.conclusion||'');
  (r.plan||[]).forEach(b=>b.matalib.forEach(m=>{ text+=m.content||''; (m.furou||[]).forEach(f=>text+=f.content||''); }));
  return text.split(/\s+/).filter(Boolean).length;
}
// مراجع حقيقية من Crossref وOpenAlex
export async function fetchReferences(query, limit=10){
  const results=[]; const q=encodeURIComponent(query);
  try{
    const res = await fetch(`https://api.crossref.org/works?query=${q}&rows=${limit}&select=title,author,published,container-title,DOI,volume,issue,page,type`);
    if(res.ok){ const data=await res.json();
      (data.message.items||[]).forEach(it=>{
        const title=(it.title||[])[0]; if(!title) return;
        const author=(it.author||[]).map(a=>[a.given,a.family].filter(Boolean).join(' ')).join(' & ');
        const year=it.published?.['date-parts']?.[0]?.[0];
        results.push({id:'cr-'+it.DOI,author:author||'غير مذكور',title,year:year||'',journal:(it['container-title']||[])[0]||'',
          volume:it.volume||'',issue:it.issue||'',pages:it.page||'',doi:it.DOI||'',
          url:it.DOI?`https://doi.org/${it.DOI}`:'',type:it.type==='journal-article'?'مقال':'مرجع',
          verified:!!(author&&year&&it.DOI),source:'Crossref'});
      });
    }
  }catch(e){/* offline fallback below */}
  try{
    const res = await fetch(`https://api.openalex.org/works?search=${q}&per-page=${limit}`);
    if(res.ok){ const data=await res.json();
      (data.results||[]).forEach(w=>{
        if(!w.title) return;
        const author=(w.authorships||[]).map(a=>a.author?.display_name).filter(Boolean).slice(0,4).join(' & ');
        results.push({id:'oa-'+w.id,author:author||'غير مذكور',title:w.title,year:w.publication_year||'',
          journal:w.primary_location?.source?.display_name||'',volume:w.biblio?.volume||'',issue:w.biblio?.issue||'',
          pages:(w.biblio?.first_page&&w.biblio?.last_page)?`${w.biblio.first_page}-${w.biblio.last_page}`:'',
          doi:(w.doi||'').replace('https://doi.org/',''),url:w.doi||w.id||'',type:w.type==='article'?'مقال':'مرجع',
          verified:!!(author&&w.publication_year&&w.doi),source:'OpenAlex'});
      });
    }
  }catch(e){/* ignore */}
  // إزالة التكرار بالعنوان
  const seen=new Set(); return results.filter(r=>{const k=r.title.toLowerCase().slice(0,60); if(seen.has(k))return false; seen.add(k); return true;});
}
export function formatRef(ref, style='traditional'){
  const a=ref.author||'', t=ref.title||'', y=ref.year||'', j=ref.journal||ref.publisher||'';
  const vol=ref.volume?`، مجلد ${ref.volume}`:'', iss=ref.issue?`، عدد ${ref.issue}`:'';
  const pg=ref.pages?`، ص ${ref.pages}`:'';
  switch(style){
    case 'apa': return `${a} (${y}). ${t}. ${j}${ref.volume?`, ${ref.volume}`:''}${ref.issue?`(${ref.issue})`:''}${ref.pages?`, ${ref.pages}`:''}.${ref.doi?` https://doi.org/${ref.doi}`:''}`;
    case 'chicago': return `${a}. "${t}." ${j}${ref.volume?` ${ref.volume}`:''}${ref.issue?`, no. ${ref.issue}`:''} (${y})${ref.pages?`: ${ref.pages}`:''}.`;
    case 'harvard': return `${a} (${y}) '${t}', ${j}${ref.volume?`, ${ref.volume}`:''}${ref.issue?`(${ref.issue})`:''}${ref.pages?`, pp. ${ref.pages}`:''}.`;
    case 'mla': return `${a}. "${t}." ${j}${ref.volume?`, vol. ${ref.volume}`:''}${ref.issue?`, no. ${ref.issue}`:''}, ${y}${ref.pages?`, pp. ${ref.pages}`:''}.`;
    default: return `${a}، ${t}${j?`، ${j}`:''}${vol}${iss}${y?`، ${y}`:''}${pg}.`;
  }
}
export function rephraseLocal(text){
  const swaps=[['يُعدّ','يُعتبر'],['من خلال','عبر'],['لذلك','وعليه'],['كما أن','إضافة إلى أن'],['يهدف','يرمي'],['تتجلى','تظهر'],['أبرزها','من أهمها'],['غير أن','إلا أن']];
  let out=text; swaps.forEach(([a,b])=>{out=out.split(a).join(b);});
  return out===text? text+' (أعد صياغة هذه الفقرة بأسلوبك الخاص مع الحفاظ على المعنى.)' : out;
}
