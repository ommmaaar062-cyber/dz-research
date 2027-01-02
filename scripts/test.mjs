import {analyzeTopic,generateResearch,proposePlan,adjustPlan,applyCaseStudy,formatRef,formatFootnote,sortRefsAlphabetical,parseTopic,filterRelevantRefs,buildIntro,selectReferences,classifyOrigin,translateTitle,verifyReference} from '../src/engine.js';
import {curatedRefs,UNIVERSITIES,FACULTIES,facultiesOf,departmentsOf,ARABIC_BOOKS} from '../src/data.js';
import * as C from '../src/citation.js';
import {researchBlocks,paginateResearch,numberedFootnotes,buildDocx} from '../src/export.js';
let fail=0; const ok=(c,m)=>{console.log((c?'OK ':'FAIL ')+m); if(!c)fail++;};
const meta={topic:'دور الذكاء الاصطناعي في تطوير التسويق الإلكتروني في الجزائر',specialty:'التسويق',level:'السنة الثالثة ليسانس',language:'ar',university:'جامعة الجزائر 3',citationStyle:'traditional'};
const parsed=parseTopic(meta.topic);
ok(parsed.subject==='الذكاء الاصطناعي'&&parsed.target==='تطوير التسويق الإلكتروني','parse دور X في Y: '+parsed.subject+' | '+parsed.target);
const a=analyzeTopic(meta);
ok(a.title&&a.problematique&&a.hypotheses.length===3,'analysis complete');
ok(!('subQuestions' in a),'no sub-questions in analysis (Omar v1.4)');
ok((a.problematique.match(/؟/g)||[]).length===1,'problematique is ONE question: '+a.problematique);
ok(a.problematique.includes('يساهم الذكاء الاصطناعي في تطوير التسويق الإلكتروني'),'problematique grammar: '+a.problematique);
ok(!/يؤثر الذكاء الاصطناعي تطوير|يساهم الذكاء الاصطناعي تطوير/.test(a.problematique+a.hypotheses.join(' ')),'no missing preposition');
ok(a.problematique.includes('التسويق الإلكتروني'),'full phrase preserved incl الإلكتروني');
ok(a.plan[0].title.includes('للذكاء الاصطناعي'),'mabhath title contraction: '+a.plan[0].title);
const a2=analyzeTopic({...meta,topic:'أثر الرقمنة على جودة الخدمات العمومية في الجزائر',specialty:'علوم التسيير'});
ok(a2.problematique.includes('يؤثر')&&a2.problematique.includes('في جودة الخدمات العمومية'),'effect grammar: '+a2.problematique);
ok(a.plan.length===3&&a.plan.every(b=>b.matalib.length===3),'plan 3x3');
ok(proposePlan(meta.topic,6,5).length===6,'plan max 6 mabahith');
const r=generateResearch(meta,a,a.plan,10);
const introWords=r.intro.split(/\s+/).filter(Boolean).length;
ok(introWords>=140&&introWords<=190,'intro half page 140-190 words: '+introWords);
ok(!r.intro.includes('الأسئلة الفرعية'),'intro has NO sub-questions');
ok((r.intro.match(/؟/g)||[]).length===1,'intro contains exactly one problematique question');
ok(r.intro.includes(a.problematique),'intro contains the problematique question');
ok(buildIntro(meta,a,a.plan).split(/\s+/).length<=190,'buildIntro half page');
ok(r.references.length>=7&&r.references.length<=8,'references 7-8 real: '+r.references.length);
ok(selectReferences(Array.from({length:12},(_,i)=>({author:'A'+i,title:'T'+i,year:2020,verified:true,relevance:12-i})),'التسويق',meta.topic).length===8,'selectReferences caps at 8');
ok(selectReferences([{author:'X',title:'Y',year:2020}],'التسويق',meta.topic).length>=7,'selectReferences fills to 7-8 from curated verified');
const blocks=researchBlocks(r);
const text=blocks.map(b=>b.text||(b.lines||[]).join(' ')).join('\n');
ok(!/الفصل الأول|فصول البحث|خلاصة الفصل/.test(text),'no chapters');
ok(text.includes('المبحث الأول')&&text.includes('المطلب الأول')&&text.includes('الخاتمة')&&text.includes('قائمة المراجع'),'structure complete');
ok(r.wordCount>=2800&&r.wordCount<=3200,'normal ~10p words 2800-3200: '+r.wordCount);
ok(r.estimatedPages===10,'estimated pages 10: '+r.estimatedPages);
const r30=generateResearch(meta,a,a.plan,30);
ok(r30.wordCount>=8500&&r30.wordCount<=9500,'detailed ~30p words 8500-9500: '+r30.wordCount);
ok(r30.estimatedPages===30,'estimated pages 30: '+r30.estimatedPages);
const r20=generateResearch(meta,a,a.plan,20);
ok(Math.abs(r20.wordCount-6000)<=400,'custom 20p ~6000 words: '+r20.wordCount);
const r5=generateResearch(meta,a,proposePlan(meta.topic,6,5),5);
ok(r5.plan.every(b=>b.matalib.every(m=>m.content.trim().length>0)),'every matlab has content even 6x5/5p');
const paras=r30.plan.flatMap(b=>b.matalib.flatMap(m=>m.content.split('\n\n')));
ok(new Set(paras).size===paras.length,'no duplicate paragraphs in 30p ('+paras.length+' paras)');
ok(paras.every(p=>p.split(/\s+/).length>=40),'paragraphs substantive');
const fake=[
 {title:'Artificial Intelligence in Digital Marketing: A Review',journal:'Journal of Marketing',author:'A',year:2023},
 {title:'الذكاء الاصطناعي ودوره في تطوير التسويق الإلكتروني',journal:'مجلة جزائرية',author:'ب',year:2024},
 {title:'Quantum Chromodynamics Lattice Simulations',journal:'Physics Letters',author:'C',year:2022},
 {title:'Medieval Poetry in Andalusia',journal:'Literature Review',author:'D',year:2020},
 {title:'Marketing Management Basics',journal:'Business',author:'E',year:2019}];
const kept=filterRelevantRefs(fake,meta.topic);
ok(kept.length===2&&kept.every(x=>/Artificial|الذكاء/.test(x.title)),'relevance filter keeps on-topic only: '+kept.map(x=>x.title).join(' | '));
ok(curatedRefs('التسويق',meta.topic).some(x=>x.author.includes('Kotler')),'curated marketing relevant kept');
ok(!curatedRefs('التسويق','دور الذكاء الاصطناعي في تطوير التعليم الجامعي في الجزائر').some(x=>x.author.includes('Kotler')),'curated marketing dropped when irrelevant');
ok(a.references.every(x=>x.verified),'curated refs verified');
ok(formatRef({author:'Philip Kotler',title:'Marketing Management',year:2016,publisher:'Pearson'},'apa').includes('(2016)'),'APA format');
ok(!formatRef({author:'A',title:'T',year:2020},'traditional').includes('ص.'),'no invented pages');
// التهميش التقليدي الجزائري: المؤلف، العنوان، دار النشر، مكان النشر، السنة، ص. X
const dzFn=formatRef({author:'موريس أنجرس',title:'منهجية البحث العلمي',publisher:'دار القصبة',place:'الجزائر',year:2006,pages:'25'},'traditional');
ok(dzFn==='موريس أنجرس، منهجية البحث العلمي، دار القصبة، الجزائر، 2006، ص. 25.','Algerian footnote style: '+dzFn);
ok(formatFootnote({author:'أ',title:'ب'},'traditional',true,false)==='المرجع نفسه.','ibid المرجع نفسه');
ok(formatFootnote({author:'موريس أنجرس',title:'ب'},'traditional',false,true)==='موريس أنجرس، المرجع السابق.','مرجع سابق');

// شرط عمر v1.3.1: صيغ كتاب/مقال/موقع + قائمة أبجدية
const artFn=formatRef({author:'لطيفة مهدي',title:'التسويق الرقمي في الجزائر',journal:'مجلة العلوم التجارية',volume:'12',issue:'3',year:2024,pages:'45-60',type:'مقال'},'traditional');
ok(artFn==='لطيفة مهدي، التسويق الرقمي في الجزائر، مجلة العلوم التجارية، المجلد 12، العدد 3، 2024، ص. 45-60.','article footnote: '+artFn);
const webFn=formatRef({author:'أحمد بن يوسف',title:'الذكاء الاصطناعي في التسويق',site:'بوابة الجامعة الجزائرية',url:'https://example.dz/article',accessed:'01/01/2027',type:'موقع إلكتروني'},'traditional');
ok(webFn.includes('بوابة الجامعة الجزائرية')&&webFn.includes('https://example.dz/article')&&webFn.includes('تاريخ الاطلاع: 01/01/2027'),'website footnote: '+webFn);
ok(formatRef({title:'صفحة بلا كاتب',site:'موقع',url:'https://x.dz',type:'موقع إلكتروني'},'traditional').includes('تاريخ الاطلاع:'),'website no-author + access date auto');
const sorted=sortRefsAlphabetical([{author:'يوسف',title:'ب'},{author:'أحمد',title:'أ'},{author:'محمد',title:'ج'}]);
ok(sorted.map(x=>x.author).join(',')==='أحمد,محمد,يوسف','references alphabetical ar: '+sorted.map(x=>x.author).join(','));
const refBlocks=blocks.filter(b=>b.section==='references'&&b.kind==='ref').map(b=>b.text);
const refAuthors=sortRefsAlphabetical(r.references).map(x=>x.author);
ok(refBlocks.every((t,i)=>t.includes(refAuthors[i])),'export references list alphabetical');
const {Document,Packer,Paragraph,TextRun,FootnoteReferenceRun}=await import('docx');
const doc=new Document({footnotes:{1:{children:[new Paragraph('هامش تجريبي')]}},sections:[{children:[new Paragraph({children:[new TextRun('نص'),new FootnoteReferenceRun(1)]})]}]});
const buf=await Packer.toBuffer(doc);
ok(buf.length>1000,'docx with footnotes generated '+buf.length+' bytes');
// قواعد عمر: مقدمة وحدها بلا تهميش، خطة وحدها، كل مطلب صفحة، تهميش يتجدد كل صفحة
ok(r.footnotes.length>=9,'generated footnotes in matalib: '+r.footnotes.length);
ok(r.footnotes.every(f=>!f.anchor.startsWith('intro:')),'no footnotes anchored in introduction');
const nf=numberedFootnotes(r);
ok(nf.every(f=>!String(f.anchor).startsWith('intro:')),'numberedFootnotes excludes intro');
// بحث قديم بهامش في المقدمة: لا يظهر
const rOld={...r,footnotes:[{id:'old-intro',anchor:'intro:0',text:'هامش مقدمة قديم'},...r.footnotes]};
ok(!numberedFootnotes(rOld).some(f=>f.text.includes('قديم')),'legacy intro footnote dropped');
const pages=paginateResearch(r);
const pageText=pg=>(pg.lines||[]).map(l=>l.text).join(' ');
ok(pages[0].section==='cover','page1 cover');
const introPages=pages.filter(pg=>pg.section==='intro');
ok(introPages.length>=1&&pageText(introPages[0]).includes('المقدمة'),'introduction starts own page');
ok(introPages.every(pg=>!(pg.footnotes||[]).length&&pg.lines.every(l=>!(l.fnRefs||[]).length)),'introduction pages have NO footnotes');
const planIdx=pages.findIndex(pg=>pg.section==='plan');
ok(planIdx>0&&pageText(pages[planIdx]).includes('خطة البحث'),'plan on own page');
ok(pages[planIdx].lines.every(l=>l.section==='plan'),'plan page contains only plan');
ok(pages[planIdx-1].section==='intro','plan starts after intro pages');
// كل مطلب يبدأ في صفحة جديدة
const matlabIds=r.plan.flatMap(b=>b.matalib.map(m=>m.id));
let matlabStartsOk=true;
matlabIds.forEach(id=>{
  const firstPage=pages.find(pg=>pg.lines.some(l=>l.matlabId===id));
  if(!firstPage||!firstPage.lines.some(l=>l.matlabId===id&&l.text.startsWith('المطلب')))matlabStartsOk=false;
  // لا مطلب آخر قبله في نفس الصفحة
  const firstLineIdx=firstPage?firstPage.lines.findIndex(l=>l.matlabId===id):-1;
  if(firstPage&&firstPage.lines.slice(0,firstLineIdx).some(l=>l.matlabId&&l.matlabId!==id))matlabStartsOk=false;
});
ok(matlabStartsOk,'each matlab starts on a fresh page ('+matlabIds.length+' matalib)');
ok(pages.some(pg=>pg.section==='conclusion'&&pageText(pg).includes('الخاتمة')),'conclusion own page');
ok(pages.some(pg=>pg.section==='references'&&pageText(pg).includes('قائمة المراجع')),'references own page');
// ترقيم التهميش يتجدد كل صفحة 1,2,3 + الرقم المرتفع يطابق أسفل صفحته
let fnPages=0, fnTotal=0, mismatch=0, restartOk=true;
pages.forEach(pg=>{
  const refsOnPage=pg.lines.flatMap(l=>l.fnRefs||[]);
  const fnsOnPage=(pg.footnotes||[]).map(f=>f.pageN);
  if(fnsOnPage.length)fnPages++;
  fnTotal+=fnsOnPage.length;
  if(JSON.stringify(refsOnPage)!==JSON.stringify(fnsOnPage))mismatch++;
  if(JSON.stringify(fnsOnPage)!==JSON.stringify(fnsOnPage.map((_,i)=>i+1)))restartOk=false;
  if(fnsOnPage.length&&!(pg.footnoteLines||[]).length)mismatch++;
  (pg.footnoteLines||[]).filter(fl=>fl.first).forEach((fl,i)=>{ if(!fl.text.startsWith((i+1)+'. '))restartOk=false; });
});
ok(mismatch===0,'every superscript ref matches footnote at bottom of SAME page');
ok(restartOk,'footnote numbering restarts 1,2,3 on every page');
ok(fnTotal>=nf.length,'all footnotes placed on pages (+page guarantee): '+fnTotal+'/'+nf.length);
ok(fnPages>=3,'footnotes spread across pages: '+fnPages+' pages with footnotes / '+pages.length+' total pages');
const matlabPages=pages.filter(pg=>pg.lines.some(l=>l.section==='matlab'));
ok(matlabPages.length>0&&matlabPages.every(pg=>(pg.footnotes||[]).length>=1),'EVERY matlab page has footnote at bottom: '+matlabPages.length+' matlab pages');
ok(pages.filter(pg=>['cover','intro','plan','references'].includes(pg.section)).every(pg=>!(pg.footnotes||[]).length),'cover/intro/plan/references pages have no footnotes');
ok(pages.filter(pg=>pg.lines.some(l=>l.section==='conclusion')).every(pg=>!(pg.footnotes||[]).length),'conclusion WITHOUT footnotes (Omar v2.1)');
// بحث قديم بهامش واحد لكل مطلب: صفحات الاستمرار تُستكمل عند التقسيم
const rLegacy={...r,footnotes:r.plan.flatMap(b=>b.matalib).map((m,i)=>({id:'leg'+i,anchor:'matlab:'+m.id+':0',text:'هامش قديم '+(i+1)}))};
const legacyPages=paginateResearch(rLegacy);
ok(legacyPages.filter(pg=>pg.lines.some(l=>l.section==='matlab')).every(pg=>(pg.footnotes||[]).length>=1),'legacy research: every matlab page footnoted after pagination guarantee');
console.log('pages: total='+pages.length+' intro='+introPages.length+' plan@'+(planIdx+1)+' matlabPages='+matlabPages.length);
// عدة هوامش في صفحة واحدة: 1،2،3 ثم تتجدد في الصفحة الموالية
const rMulti={...r,footnotes:[...r.footnotes,
 {id:'x1',anchor:r.footnotes[0].anchor,text:'هامش إضافي أول في نفس المطلب'},
 {id:'x2',anchor:r.footnotes[0].anchor,text:'هامش إضافي ثانٍ في نفس المطلب'}]};
const mp=paginateResearch(rMulti);
const multiPage=mp.find(pg=>(pg.footnotes||[]).length>=3);
ok(!!multiPage&&JSON.stringify(multiPage.footnotes.map(f=>f.pageN))===JSON.stringify(multiPage.footnotes.map((_,i)=>i+1)),'same page footnotes numbered 1,2,3...: '+multiPage.footnotes.map(f=>f.pageN).join(','));
const afterMulti=mp.slice(mp.indexOf(multiPage)+1).find(pg=>(pg.footnotes||[]).length);
ok(!!afterMulti&&afterMulti.footnotes[0].pageN===1,'next page numbering restarts at 1');
const rDel={...r,footnotes:r.footnotes.filter((_,i)=>i!==2)};
ok(numberedFootnotes(rDel).every((f,i)=>f.n===i+1),'renumbering after delete');
// DOCX: حواشي حقيقية + فواصل صفحات + ترقيم يتجدد كل صفحة
const blob=await buildDocx(r);
const buf2=Buffer.from(await blob.arrayBuffer());
ok(buf2.length>5000,'buildDocx generated '+buf2.length+' bytes');
const JSZip=(await import('jszip')).default;
const zip=await JSZip.loadAsync(buf2);
const docXmlStr=await zip.file('word/document.xml').async('string');
const fnXmlStr=await zip.file('word/footnotes.xml').async('string');
const refCount=(docXmlStr.match(/footnoteReference/g)||[]).length;
const fnCount=(fnXmlStr.match(/<w:footnote /g)||[]).length;
const pbCount=(docXmlStr.match(/pageBreakBefore/g)||[]).length;
console.log([refCount,fnCount,pbCount].join(' | '));
ok(refCount===nf.length,'DOCX superscript footnote refs in text: '+refCount);
ok(fnCount>=nf.length,'DOCX true footnotes.xml entries: '+fnCount);
ok(pbCount>=12,'DOCX pageBreakBefore count (intro/plan/each matlab/conclusion/refs): '+pbCount);
ok(docXmlStr.includes('<w:footnotePr><w:numRestart w:val="eachPage"/></w:footnotePr>'),'DOCX footnotePr numRestart=eachPage present');
const sect=docXmlStr.match(/<w:sectPr[\s\S]*?<\/w:sectPr>/)[0];
ok(sect.indexOf('footnotePr')>-1&&sect.indexOf('footnotePr')<sect.indexOf('pgSz'),'DOCX footnotePr before pgSz in sectPr (schema order)');

// التحقق الثلاثي + أولوية جزائرية/عربية + ترجمة الأجنبي (قاعدة عمر v1.5)
ok(classifyOrigin({title:'دراسة',countries:['DZ']})==='dz','origin DZ by affiliation country');
ok(classifyOrigin({title:'x',journal:'مجلة جزائرية',url:'https://www.asjp.cerist.dz/x'})==='dz','origin DZ by ASJP');
ok(classifyOrigin({title:'دراسة عربية',countries:['EG']})==='arab','origin Arab by country');
ok(classifyOrigin({title:'Marketing Management',publisher:'Pearson'})==='foreign','origin foreign');
ok(translateTitle('Marketing Management').includes('إدارة التسويق'),'translate Marketing Management: '+translateTitle('Marketing Management'));
ok(translateTitle('Artificial Intelligence in Digital Marketing').includes('الذكاء الاصطناعي'),'translate AI title');
const vGood=verifyReference({author:'أحمد بن يوسف',title:'الذكاء الاصطناعي والتسويق الإلكتروني في الجزائر',year:2024,journal:'مجلة العلوم الاقتصادية',doi:'10.1234/abcd',url:'https://doi.org/10.1234/abcd',source:'Crossref + OpenAlex',crossMatch:true,linkResolved:true,countries:['DZ'],relevance:9},meta.topic);
ok(vGood.verified3&&vGood.checksPassed===4&&vGood.origin==='dz','triple verification 4/4 DZ: '+vGood.checks.map(c=>c.ok).join(','));
const vBad=verifyReference({author:'غير مذكور',title:'شيء مجهول',year:'',source:'',relevance:0},meta.topic);
ok(!vBad.verified3,'unverified flagged not verified');
const mixed=[
 {author:'F1',title:'Artificial Intelligence and Digital Marketing',year:2023,journal:'J Marketing',doi:'10.1/a',source:'Crossref',relevance:9},
 {author:'F2',title:'Digital Marketing Strategy',year:2022,journal:'J Digital',doi:'10.1/b',source:'Crossref',relevance:9},
 {author:'F3',title:'Artificial Intelligence in Business',year:2021,journal:'J Business',doi:'10.1/c',source:'Crossref',relevance:9},
 {author:'F4',title:'Marketing Management',year:2020,journal:'J M',doi:'10.1/d',source:'Crossref',relevance:9},
 {author:'جزائري1',title:'الذكاء الاصطناعي والتسويق الإلكتروني في الجزائر',year:2024,journal:'مجلة جزائرية',doi:'10.2/a',source:'Crossref',countries:['DZ'],relevance:6},
 {author:'جزائري2',title:'التسويق الإلكتروني في المؤسسات الجزائرية',year:2023,journal:'مجلة الباحث',doi:'10.2/b',source:'OpenAlex',countries:['DZ'],relevance:6},
 {author:'عربي1',title:'الذكاء الاصطناعي في التسويق',year:2024,journal:'مجلة عربية',doi:'10.2/c',source:'Crossref',countries:['EG'],relevance:6},
 {author:'عربي2',title:'التسويق الرقمي في الوطن العربي',year:2022,journal:'مجلة التسويق',doi:'10.2/d',source:'Crossref',countries:['SA'],relevance:6},
 {author:'عربي3',title:'تطبيقات الذكاء الاصطناعي',year:2023,journal:'مجلة الإدارة',doi:'10.2/e',source:'Crossref',countries:['JO'],relevance:6}];
const sel=selectReferences(mixed,'التسويق',meta.topic);
ok(sel.length>=7&&sel.length<=8,'select 7-8: '+sel.length);
ok(sel.filter(r=>r.origin!=='foreign').length>=4,'majority Arabic/Algerian: '+sel.map(r=>r.origin).join(','));
ok(sel[0].origin==='dz','Algerian first');
ok(sel.every(r=>r.checks&&r.checks.length===4),'every selected ref has 4 checks');
ok(formatRef({author:'Philip Kotler',title:'Marketing Management',year:2016,publisher:'Pearson',type:'كتاب'}).includes('إدارة التسويق (Marketing Management)'),'foreign footnote translated with original: '+formatRef({author:'Philip Kotler',title:'Marketing Management',year:2016,publisher:'Pearson',type:'كتاب'}));





// v2.0.0 — 20 ميزة
const F=await import('../src/features.js');
const {exportPptx}=await import('../src/export.js');
ok(F.thesisStructure('master').mabahith===4&&F.thesisStructure('licence').mabahith===3,'1 thesis templates licence/master');
ok(typeof exportPptx==='function','2 pptx export exists');
const sim=F.similarityReport(r);
ok(sim.percent>=0&&sim.paragraphs>5,'3 similarity report: '+sim.percent+'% pairs='+sim.pairs.length);
const rDup={...r,conclusion:r.plan[0].matalib[0].content};
ok(F.similarityReport(rDup).pairs.length>=1,'3 duplicate paragraph detected');
ok(F.translateHeadings('fr').intro==='Introduction'&&F.translateHeadings('en').refs==='References','4 translation headings fr/en');
const rows=F.parseTableData('العنصر,القيمة\nأ,40\nب,80');
ok(F.chartBars(rows)[1].pct===100&&F.markdownTable(rows).includes('|---|'),'5 table+chart bars');
const qs=[{id:'q1',text:'رضا',type:'scale',options:[]},{id:'q2',text:'استعمال',type:'choice',options:['نعم','لا']}];
const resp=[{answers:{q1:5,q2:'نعم'}},{answers:{q1:3,q2:'نعم'}},{answers:{q1:4,q2:'لا'}}];
const an=F.analyzeSurvey(qs,resp);
ok(an[0].average===4&&an[1].distribution[0].pct===67,'6 survey analysis avg/pct');
ok(F.parseSurveyCsv('q1,q2\n5,نعم\n2,لا',qs).length===2,'6 survey CSV import');
ok(F.surveySummaryText(qs,resp).includes('المتوسط الحسابي'),'6 survey summary text');
const shared=F.decodeShare(F.encodeShare(r));
ok(shared.analysis.title===r.analysis.title,'7 share link encode/decode roundtrip');
ok(F.UNIVERSITY_PRESETS.length>=5,'8 university presets');
ok(F.THEMES.length>=5,'19 university themes');
const sum=F.summarizeText(Array.from({length:20},(_,i)=>`جملة علمية رقم ${i} حول التسويق الإلكتروني والذكاء الاصطناعي في الجزائر وأثرهما على المؤسسات.`).join(' '),5);
ok(sum.split('جملة').length-1<=6,'11 extractive summary');
ok(typeof F.extractPdfText==='function','11 pdf text extraction (pdfjs)');
const dq=F.defenseQuestions(r);
ok(dq.length>=10&&dq.every(x=>x.q&&x.a!==undefined),'12 defense questions: '+dq.length);
ok(F.comparePlan(r.plan).length===4,'13 plan comparison templates');
ok(F.asjpSearchLinks('تسويق').every(l=>l.url.includes('asjp')),'14 ASJP direct links');
ok(F.proofreadLocal('الاشكالية في الجامعه').text.includes('الإشكالية'),'15 proofread local ar');
ok(typeof F.proofreadApi==='function'&&typeof F.translateText==='function','15/4 LanguageTool + MyMemory APIs wired');
ok(blocks.some(b=>b.section==='toc'&&b.text==='فهرس المحتويات'),'16 automatic TOC block');
const tocPage=pages.find(pg=>pg.section==='toc');
ok(!!tocPage&&!(tocPage.footnotes||[]).length,'16 TOC own page no footnotes');
ok(pages.filter(pg=>['cover','intro','plan','references','toc'].includes(pg.section)).every(pg=>!(pg.footnotes||[]).length),'toc/intro/plan/refs no footnotes');
const st=F.statsOf([r,r30]);
ok(st.count===2&&st.pages===40&&st.references>=14,'20 statistics');
ok(typeof F.cloudPosts==='function'&&typeof F.cloudSaveResearch==='function','10/18 cloud posts+save wired (dzr tables)');

// ---- v2.1.0 محرك التهميش والتوثيق ----
const kotler={author:'Philip Kotler & Kevin Lane Keller',title:'Marketing Management',year:2016,publisher:'Pearson',place:'Boston',edition:'15',type:'كتاب'};
ok(C.CITATION_SYSTEMS.length===12,'12 citation systems: '+C.CITATION_SYSTEMS.map(x=>x.id).join(','));
ok(C.formatInText(kotler,'apa7','25')==='(Kotler & Keller, 2016, p. 25)','APA7 in-text example');
ok(C.formatInText(kotler,'apa6','25')==='(Kotler & Keller, 2016, p. 25)','APA6 in-text');
ok(C.formatBibliography(kotler,'apa7').startsWith('Kotler, P., & Keller, K. L. (2016). Marketing Management.'),'APA7 bibliography: '+C.formatBibliography(kotler,'apa7'));
ok(C.formatInText({author:'Philip Kotler',year:2016},'harvard','25')==='(Kotler, 2016, p. 25)','Harvard in-text example');
ok(C.formatNote(kotler,'chicago-notes',{page:'25'}).includes('(Boston: Pearson, 2016), 25'),'Chicago notes footnote');
ok(C.formatNote(kotler,'chicago-notes',{ibid:true,page:'26'})==='Ibid., 26','Chicago Ibid.');
ok(C.formatInText(kotler,'chicago-ad','25')==='(Kotler and Keller 2016, 25)','Chicago author-date');
ok(C.formatInText(kotler,'mla9','25')==='(Kotler and Keller 25)','MLA9 in-text');
ok(C.formatBibliography(kotler,'mla8').includes('15 ed.'),'MLA8 edition');
ok(C.formatInText(kotler,'iso690-ad')==='(KOTLER; KELLER, 2016)','ISO690 author-date');
ok(C.formatInText(kotler,'iso690-num','',3)==='[3]'&&C.formatInText(kotler,'ieee','',3)==='[3]'&&C.formatInText(kotler,'vancouver','',3)==='(3)','numeric systems ISO/IEEE/Vancouver');
ok(C.formatBibliography({author:'A B',title:'T',journal:'J',volume:'2',issue:'1',pages:'1-9',year:2024,type:'مقال'},'ieee').includes('vol. 2'),'IEEE article');
ok(C.formatBibliography({author:'A B',title:'T',journal:'J',volume:'2',issue:'1',pages:'1-9',year:2024,type:'مقال'},'vancouver').includes('2024;2(1):1-9'),'Vancouver article');
ok(C.SOURCE_TYPES.length===18,'18 source types');
const law=C.formatBibliography({sourceType:'law',lawNumber:'24-01',date:'01/01/2024',title:'قانون المالية',officialJournal:'',issue:'5',pages:'3'},'traditional');
ok(law.includes('رقم 24-01')&&law.includes('العدد 5'),'traditional law citation: '+law);
ok(C.formatBibliography({sourceType:'master',author:'طالب',title:'مذكرة',university:'جامعة المسيلة',faculty:'كلية العلوم الاقتصادية والتجارية وعلوم التسيير',specialty:'التسويق',year:2026},'traditional').includes('مذكرة ماستر'),'master memo citation');
ok(C.missingFields({sourceType:'book',title:'بلا مؤلف'}).includes('المؤلف'),'missing fields detected, not invented');
ok(C.findDuplicates([{author:'أ',title:'ب'},{author:'أ',title:'ب'}]).length===1,'duplicate detection');
const audit=C.auditCitations(r);
ok(audit.refsCount===r.references.length,'audit runs on research: '+audit.issues.length+' issues');
ok(C.extractGuideRules('يعتمد APA 7 والحواشي أسفل الصفحة ويتجدد كل صفحة').length>=2,'guide rules extraction for review');
ok(UNIVERSITIES.length>=60&&UNIVERSITIES.some(u=>u.includes('المسيلة'))&&UNIVERSITIES.some(u=>u.includes('بومرداس')),'universities incl Msila/Boumerdes: '+UNIVERSITIES.length);
ok(FACULTIES.length>=14&&facultiesOf('جامعة الجزائر 3 — إبراهيم سلطان شيبوط').some(f=>f.includes('اقتصادية')),'faculties of Alger 3');
ok(Object.keys(ARABIC_BOOKS).length>=15,'Arabic book banks by specialty: '+Object.keys(ARABIC_BOOKS).length);
ok(curatedRefs('التسويق',meta.topic)[0].language==='ar','Arabic specialty books first');
ok(r.footnotes.every(f=>!f.anchor.startsWith('conclusion:')),'generated: conclusion no footnote anchors');
const rApa=generateResearch({...meta,citationStyle:'apa7'},a,a.plan,10);
const apaPages=paginateResearch(rApa);
ok(apaPages.every(pg=>!(pg.footnotes||[]).length),'APA: no bottom footnotes');
ok(apaPages.some(pg=>pg.lines.some(l=>/\(\S+.*\d{4}/.test(l.text))),'APA in-text citations embedded in pages');
const rCont=generateResearch({...meta,footnoteNumbering:'continuous'},a,a.plan,10);
const contNums=paginateResearch(rCont).flatMap(pg=>(pg.footnotes||[]).map(f=>f.pageN));
ok(contNums.length>3&&contNums[contNums.length-1]>3&&contNums.every((n,i)=>i===0||n>contNums[i-1]),'continuous footnote numbering option');
const docxCont=await buildDocx(rCont);
const zipC=await JSZip.loadAsync(await docxCont.arrayBuffer());
ok((await zipC.file('word/document.xml').async('string')).includes('numRestart w:val="continuous"'),'DOCX continuous restart option');

// ---- v2.1.1 citation cascading selects data ----
ok(UNIVERSITIES.length===67,'citation universities populated: '+UNIVERSITIES.length);
ok(UNIVERSITIES.every(u=>facultiesOf(u).length>0),'every university has faculties for citation select');
ok(UNIVERSITIES.every(u=>facultiesOf(u).every(f=>departmentsOf(f).length>0)),'every faculty has departments for citation select');
ok(!!UNIVERSITIES[0]&&!!facultiesOf(UNIVERSITIES[0])[0]&&!!departmentsOf(facultiesOf(UNIVERSITIES[0])[0])[0],'citation default university/faculty/department selected');

// ---- v2.3.0 عدد المباحث + دراسة حالة اختيارية + دخول PDF ----
ok(proposePlan(meta.topic,1,1).length===1&&proposePlan(meta.topic,1,1)[0].matalib.length===1,'v2.3 plan min 1x1');
ok(proposePlan(meta.topic,6,5).every(b=>b.matalib.length===5),'v2.3 plan max 6x5');
ok(proposePlan(meta.topic,99,99).length===6&&proposePlan(meta.topic,0,0)[0].matalib.length===1,'v2.3 counts clamped 1-6 / 1-5');
const aCustom=analyzeTopic({...meta,mabahithCount:5,matalibCount:2});
ok(aCustom.plan.length===5&&aCustom.plan.every(b=>b.matalib.length===2),'v2.3 analyze respects chosen counts 5x2');
const edited=proposePlan(meta.topic,3,3); edited[0].title='عنوان معدّل من الطالب';
const grown=adjustPlan(edited,meta.topic,5,4,{});
ok(grown.length===5&&grown.every(b=>b.matalib.length===4)&&grown[0].title==='عنوان معدّل من الطالب','v2.3 adjustPlan grows preserving edits');
const shrunk=adjustPlan(grown,meta.topic,2,2,{});
ok(shrunk.length===2&&shrunk.every(b=>b.matalib.length===2)&&shrunk[0].title==='عنوان معدّل من الطالب','v2.3 adjustPlan shrinks preserving edits');
// بدون دراسة حالة افتراضيًا: لا أثر لها في الخطة/المنهج/المحتوى/المراجع
ok(!JSON.stringify(a.plan).includes('دراسة الحالة')&&!a.method.includes('دراسة حالة'),'v2.3 default analysis has NO case study');
const rNoCase=generateResearch(meta,a,a.plan,10);
const noCaseText=JSON.stringify([rNoCase.plan,rNoCase.intro,rNoCase.conclusion,rNoCase.analysis.method,rNoCase.references.map(x=>x.title+' '+(x.titleAr||''))]);
ok(!noCaseText.includes('دراسة الحالة')&&!/case study/i.test(noCaseText),'v2.3 generated research without case study anywhere');
ok(rNoCase.references.length>=7,'v2.3 refs still 7-8 without case refs: '+rNoCase.references.length);
// خطة قديمة فيها دراسة حالة + مفتاح مغلق => تُزال عند التوليد
const rStripped=generateResearch({...meta,caseStudy:false},a,proposePlan(meta.topic,3,3,{caseStudy:true}),10);
ok(!JSON.stringify(rStripped.plan).includes('دراسة الحالة'),'v2.3 legacy case plan stripped when toggle OFF');
// تفعيل دراسة الحالة: مبحث تطبيقي + استبيان + جدول
const aCase=analyzeTopic({...meta,caseStudy:true});
ok(aCase.plan[2].title.includes('دراسة الحالة')&&aCase.method.includes('دراسة حالة'),'v2.3 case ON in plan+method');
const rCase=generateResearch({...meta,caseStudy:true},aCase,aCase.plan,10);
const caseText=JSON.stringify(rCase.plan);
ok(caseText.includes('دراسة الحالة')&&caseText.includes('استبيان دراسة الحالة')&&caseText.includes('| المحور |'),'v2.3 case ON adds questionnaire+table');
ok(rCase.wordCount>=2800&&rCase.wordCount<=3300,'v2.3 case research word count sane: '+rCase.wordCount);
// عدد مباحث صغير + دراسة حالة => مطلب إضافي، وإلغاؤها يزيله
const smallCase=proposePlan(meta.topic,2,2,{caseStudy:true});
ok(smallCase.length===2&&smallCase[1].matalib.length===3&&smallCase[1].matalib[2].title.includes('دراسة الحالة'),'v2.3 case مطلب added when mabahith<3');
ok(!JSON.stringify(applyCaseStudy(smallCase,meta.topic,false)).includes('دراسة الحالة'),'v2.3 toggling OFF removes case مطلب');
ok(JSON.stringify(applyCaseStudy(proposePlan(meta.topic,4,3),meta.topic,true)).includes('دراسة الحالة'),'v2.3 toggling ON adds case to existing plan');
// مذكرة defaults remain
ok(F.thesisStructure('licence').mabahith===3&&F.thesisStructure('master').mabahith===4,'v2.3 thesis defaults unchanged');
// دخول إلى ملف PDF: بناء blob فعلي (canvas/jsPDF في المتصفح؛ هنا نتحقق من الواجهة)
const exp=await import('../src/export.js');
ok(typeof exp.openPdf==='function'&&typeof exp.buildPdfBlob==='function'&&typeof exp.exportPdf==='function','v2.3 openPdf/buildPdfBlob/exportPdf wired');

// ---- v2.4.0 واجهة بسيطة + PDF مباشر + تعديل Word ----
const appSrc=await import('node:fs').then(fs=>fs.readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8'));
ok(appSrc.includes('bottomnav')&&['الرئيسية','إنشاء بحث','بحوثي','الأدوات'].every(x=>appSrc.includes(x)),'v2.4 bottom nav 4 simple items');
ok((appSrc.match(/دخول مباشر إلى PDF/g)||[]).length>=3,'v2.4 direct PDF button in done/editor/mine');
ok((appSrc.match(/تعديل في Word/g)||[]).length>=3&&appSrc.includes('قابل للتعديل بالكامل'),'v2.4 Word edit button + editable note');
ok(appSrc.includes('moreNav')&&appSrc.includes('كل الأقسام'),'v2.4 all sections reachable from Tools');
ok(appSrc.includes('v2.5.0'),'v2.5 footer version');
ok(typeof exp.exportDocx==='function','v2.4 exportDocx editable DOCX wired');


// ---- v2.5.0 بوابة متابعة فيسبوك ----
ok(appSrc.includes('تابعنا على فيسبوك باش تدخل'),'fb gate title');
ok(appSrc.includes('راني تابعته، دخّلني'),'fb gate enter button');
ok(appSrc.includes('dzr_fb_gate_v1'),'fb gate unlock saved locally');
ok(appSrc.includes('ما يقدرش يتحقق تقنيًا من المتابعة'),'fb gate honest verification note');
ok(appSrc.includes('61582188165362'),'fb gate Omar facebook id');

console.log(fail?'TESTS FAILED':'ALL TESTS OK'); process.exit(fail?1:0);

