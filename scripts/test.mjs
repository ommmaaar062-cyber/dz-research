import {analyzeTopic,generateResearch,proposePlan,formatRef,parseTopic,filterRelevantRefs} from '../src/engine.js';
import {curatedRefs} from '../src/data.js';
import {researchBlocks,paginateResearch,numberedFootnotes,buildDocx} from '../src/export.js';
let fail=0; const ok=(c,m)=>{console.log((c?'OK ':'FAIL ')+m); if(!c)fail++;};
const meta={topic:'دور الذكاء الاصطناعي في تطوير التسويق الإلكتروني في الجزائر',specialty:'التسويق',level:'السنة الثالثة ليسانس',language:'ar',university:'جامعة الجزائر 3',citationStyle:'traditional'};
const parsed=parseTopic(meta.topic);
ok(parsed.subject==='الذكاء الاصطناعي'&&parsed.target==='تطوير التسويق الإلكتروني','parse دور X في Y: '+parsed.subject+' | '+parsed.target);
const a=analyzeTopic(meta);
ok(a.title&&a.problematique&&a.subQuestions.length===4&&a.hypotheses.length===3,'analysis complete');
ok(a.problematique.includes('يساهم الذكاء الاصطناعي في تطوير التسويق الإلكتروني'),'problematique grammar: '+a.problematique);
ok(!/يؤثر الذكاء الاصطناعي تطوير|يساهم الذكاء الاصطناعي تطوير/.test(a.problematique+a.subQuestions.join(' ')+a.hypotheses.join(' ')),'no missing preposition');
ok(a.subQuestions.some(q=>q.includes('التسويق الإلكتروني')),'full phrase preserved incl الإلكتروني');
ok(a.plan[0].title.includes('للذكاء الاصطناعي'),'mabhath title contraction: '+a.plan[0].title);
const a2=analyzeTopic({...meta,topic:'أثر الرقمنة على جودة الخدمات العمومية في الجزائر',specialty:'علوم التسيير'});
ok(a2.problematique.includes('يؤثر')&&a2.problematique.includes('في جودة الخدمات العمومية'),'effect grammar: '+a2.problematique);
ok(a.plan.length===3&&a.plan.every(b=>b.matalib.length===3),'plan 3x3');
ok(proposePlan(meta.topic,6,5).length===6,'plan max 6 mabahith');
const r=generateResearch(meta,a,a.plan,10);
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
ok(!formatRef({author:'A',title:'T',year:2020},'traditional').includes('ص '),'no invented pages');
const {Document,Packer,Paragraph,TextRun,FootnoteReferenceRun}=await import('docx');
const doc=new Document({footnotes:{1:{children:[new Paragraph('هامش تجريبي')]}},sections:[{children:[new Paragraph({children:[new TextRun('نص'),new FootnoteReferenceRun(1)]})]}]});
const buf=await Packer.toBuffer(doc);
ok(buf.length>1000,'docx with footnotes generated '+buf.length+' bytes');
// التهميش أسفل كل صفحة + ترقيم مرتفع في النص
ok(r.footnotes.length>=10,'generated footnotes anchored: '+r.footnotes.length);
const nf=numberedFootnotes(r);
ok(nf.every((f,i)=>f.n===i+1),'footnote numbers sequential 1..N');
const pages=paginateResearch(r);
let fnPages=0, fnTotal=0, mismatch=0;
pages.forEach(pg=>{
  const refsOnPage=pg.lines.flatMap(l=>l.fnRefs||[]);
  const fnsOnPage=(pg.footnotes||[]).map(f=>f.n);
  if(fnsOnPage.length)fnPages++;
  fnTotal+=fnsOnPage.length;
  if(JSON.stringify(refsOnPage)!==JSON.stringify(fnsOnPage))mismatch++;
  if(fnsOnPage.length&&!(pg.footnoteLines||[]).length)mismatch++;
});
ok(mismatch===0,'every superscript ref matches footnote at bottom of SAME page');
ok(fnTotal===nf.length,'all footnotes placed on pages: '+fnTotal+'/'+nf.length);
ok(fnPages>=3,'footnotes spread across pages, not last page only: '+fnPages+' pages with footnotes / '+pages.length);
// إعادة ترقيم بعد حذف هامش
const rDel={...r,footnotes:r.footnotes.filter((_,i)=>i!==2)};
ok(numberedFootnotes(rDel).every((f,i)=>f.n===i+1),'renumbering after delete');
// DOCX: حواشي حقيقية مرجعية في النص
const blob=await buildDocx(r);
const buf2=Buffer.from(await blob.arrayBuffer());
ok(buf2.length>5000,'buildDocx generated '+buf2.length+' bytes');
import {execSync} from 'child_process'; import {writeFileSync} from 'fs';
writeFileSync('/tmp/dzr-test.docx',buf2);
const docXml=execSync('python3 -c "import zipfile,sys;z=zipfile.ZipFile(\'/tmp/dzr-test.docx\');print(z.namelist());print(z.read(\'word/document.xml\').decode().count(\'footnoteReference\'));print(z.read(\'word/footnotes.xml\').decode().count(\'<w:footnote \'))"').toString();
console.log(docXml.trim().split('\n').slice(-2).join(' | '));
const [refCount,fnCount]=docXml.trim().split('\n').slice(-2).map(Number);
ok(refCount===nf.length,'DOCX superscript footnote refs in text: '+refCount);
ok(fnCount>=nf.length,'DOCX true footnotes.xml entries: '+fnCount);
console.log(fail?'TESTS FAILED':'ALL TESTS OK'); process.exit(fail?1:0);
