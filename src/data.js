// DZ RESEARCH — بيانات الجامعات والتخصصات والمراجع الموثقة
export const UNIVERSITIES = [
  'جامعة الجزائر 1 — بن يوسف بن خدة','جامعة الجزائر 2 — أبو القاسم سعد الله','جامعة الجزائر 3 — إبراهيم سلطان شيبوط',
  'جامعة وهران 1 — أحمد بن بلة','جامعة وهران 2 — محمد بن أحمد','جامعة قسنطينة 1 — الإخوة منتوري','جامعة قسنطينة 2 — عبد الحميد مهري',
  'جامعة البليدة 1 — سعد دحلب','جامعة البليدة 2 — علي لونيسي','جامعة تلمسان — أبو بكر بلقايد','جامعة سطيف 1 — فرحات عباس',
  'جامعة سطيف 2 — محمد لمين دباغين','جامعة عنابة — باجي مختار','جامعة بجاية — عبد الرحمان ميرة','جامعة تيزي وزو — مولود معمري',
  'جامعة مستغانم — عبد الحميد بن باديس','جامعة ورقلة — قاصدي مرباح','جامعة بسكرة — محمد خيضر','جامعة الأغواط — عمار ثليجي',
  'جامعة باتنة 1 — الحاج لخضر','جامعة باتنة 2 — مصطفى بن بولعيد','جامعة المسيلة — محمد بوضياف','جامعة الشلف — حسيبة بن بوعلي',
  'جامعة جيجل — محمد الصديق بن يحيى','جامعة سكيكدة — 20 أوت 1955','جامعة قالمة — 8 ماي 1945','جامعة أم البواقي — العربي بن مهيدي',
  'جامعة تبسة — العربي التبسي','جامعة أدرار — أحمد دراية','جامعة غرداية','جامعة بشار — طاهري محمد','جامعة تيبازة — عبد الله مرسلي',
  'جامعة خميس مليانة — جيلالي بونعامة','جامعة المدية — يحيى فارس','جامعة البويرة — أكلي محند أولحاج','جامعة عين تموشنت — بلحاج بوشعيب',
  'جامعة سيدي بلعباس — جيلالي اليابس','جامعة معسكر — مصطفى اسطمبولي','جامعة سعيدة — مولاي الطاهر','جامعة تيارت — ابن خلدون',
  'جامعة الأغواط','المركز الجامعي ميلة — عبد الحفيظ بوالصوف','المركز الجامعي النعامة — صالحي أحمد','جامعة الوادي — حمة لخضر',
  'جامعة الطارف — الشاذلي بن جديد','جامعة خنشلة — عباس لغرور','جامعة سوق أهراس — محمد الشريف مساعدية','جامعة تيسمسيلت — أحمد بن يحيى الونشريسي'
];
export const SPECIALTIES = [
  'العلوم الاقتصادية','العلوم التجارية','علوم التسيير','المحاسبة والمالية','التسويق','الحقوق والعلوم السياسية',
  'العلوم الإنسانية والاجتماعية','العلوم والتكنولوجيا','الإعلام والاتصال','العلوم الطبيعية والحياة','الرياضيات والإعلام الآلي',
  'الهندسة','الطب والعلوم الصحية','اللغات والآداب','العلوم الإسلامية','الفنون','علم النفس','علم الاجتماع','التاريخ','الجغرافيا والتهيئة العمرانية'
];
export const LEVELS = ['السنة الأولى ليسانس','السنة الثانية ليسانس','السنة الثالثة ليسانس','السنة الأولى ماستر','السنة الثانية ماستر','دكتوراه'];
export const CITATION_STYLES = [
  {id:'traditional',label:'التهميش التقليدي الجزائري'},
  {id:'apa',label:'APA'},
  {id:'chicago',label:'Chicago'},
  {id:'harvard',label:'Harvard'},
  {id:'mla',label:'MLA'}
];
// كتب موثقة معروفة (بلا أرقام صفحات مخترعة)
export const CURATED_BOOKS = {
  'العلوم الاقتصادية':[
    {author:'N. Gregory Mankiw',title:'Principles of Economics',year:2020,publisher:'Cengage',type:'كتاب',verified:true},
    {author:'Olivier Blanchard',title:'Macroeconomics',year:2021,publisher:'Pearson',type:'كتاب',verified:true},
    {author:'Hal R. Varian',title:'Intermediate Microeconomics',year:2019,publisher:'W. W. Norton',type:'كتاب',verified:true}],
  'التسويق':[
    {author:'Philip Kotler & Kevin Lane Keller',title:'Marketing Management',year:2016,publisher:'Pearson',type:'كتاب',verified:true},
    {author:'Philip Kotler & Gary Armstrong',title:'Principles of Marketing',year:2020,publisher:'Pearson',type:'كتاب',verified:true}],
  'علوم التسيير':[
    {author:'Stephen P. Robbins & Mary Coulter',title:'Management',year:2021,publisher:'Pearson',type:'كتاب',verified:true},
    {author:'Michael E. Porter',title:'Competitive Strategy',year:1980,publisher:'Free Press',type:'كتاب',verified:true}],
  'المحاسبة والمالية':[
    {author:'Jerry J. Weygandt et al.',title:'Financial Accounting',year:2021,publisher:'Wiley',type:'كتاب',verified:true},
    {author:'Richard A. Brealey et al.',title:'Principles of Corporate Finance',year:2020,publisher:'McGraw-Hill',type:'كتاب',verified:true}],
  'منهجية':[
    {author:'عمار بوحوش ومحمد محمود الذنيبات',title:'مناهج البحث العلمي وطرق إعداد البحوث',year:2007,publisher:'ديوان المطبوعات الجامعية',place:'الجزائر',type:'كتاب',verified:true},
    {author:'موريس أنجرس',title:'منهجية البحث العلمي في العلوم الإنسانية',year:2006,publisher:'دار القصبة',place:'الجزائر',type:'كتاب',verified:true},
    {author:'محمد عبيدات وآخرون',title:'منهجية البحث العلمي: القواعد والمراحل والتطبيقات',year:1999,publisher:'دار وائل',place:'عمّان، الأردن',type:'كتاب',verified:true},
    {author:'رجاء وحيد دويدري',title:'البحث العلمي: أساسياته النظرية وممارسته العملية',year:2000,publisher:'دار الفكر',place:'دمشق، سوريا',type:'كتاب',verified:true},
    {author:'عبد الرحمن بدوي',title:'مناهج البحث العلمي',year:1977,publisher:'وكالة المطبوعات',place:'الكويت',type:'كتاب',verified:true},
    {author:'John W. Creswell',title:'Research Design',year:2018,publisher:'SAGE',type:'كتاب',verified:true},
    {author:'Mark Saunders et al.',title:'Research Methods for Business Students',year:2019,publisher:'Pearson',type:'كتاب',verified:true},
    {author:'Uma Sekaran & Roger Bougie',title:'Research Methods for Business',year:2016,publisher:'Wiley',type:'كتاب',verified:true},
    {author:'Alan Bryman',title:'Social Research Methods',year:2016,publisher:'Oxford University Press',type:'كتاب',verified:true},
    {author:'Earl Babbie',title:'The Practice of Social Research',year:2016,publisher:'Cengage',type:'كتاب',verified:true},
    {author:'Robert K. Yin',title:'Case Study Research and Applications',year:2018,publisher:'SAGE',type:'كتاب',verified:true}]
};
export const ASJP_JOURNALS = [
  {name:'المنصة الجزائرية للمجلات العلمية ASJP',url:'https://www.asjp.cerist.dz',field:'كل المجالات'},
  {name:'مجلة العلوم الاقتصادية وعلوم التسيير — جامعة سطيف 1',url:'https://www.asjp.cerist.dz/en/PresentationRevue/63',field:'اقتصاد وتسيير'},
  {name:'مجلة علوم الاقتصاد والتسيير والتجارة — جامعة الجزائر 3',url:'https://www.asjp.cerist.dz/en/PresentationRevue/258',field:'اقتصاد وتجارة'},
  {name:'مجلة الباحث الاقتصادي — جامعة سكيكدة',url:'https://www.asjp.cerist.dz/en/PresentationRevue/85',field:'اقتصاد'},
  {name:'مجلة اقتصاد المال والأعمال — جامعة ميلة',url:'https://www.asjp.cerist.dz/en/PresentationRevue/109',field:'مالية وأعمال'},
  {name:'الدراسات المالية والمحاسبية والإدارية — جامعة أم البواقي',url:'https://www.asjp.cerist.dz/en/PresentationRevue/58',field:'محاسبة ومالية'}
];
// كلمات مفتاحية لكل مجال: لا تُقترح كتب التخصص إلا إذا كان الموضوع ذا صلة بها فعلًا
export const FIELD_KEYWORDS = {
  'العلوم الاقتصادية':['اقتصاد','اقتصادي','السوق','النمو','البطالة','التضخم','النقدي','المالي العام','التنمية'],
  'التسويق':['تسويق','المستهلك','العلامة','الإعلان','المبيعات','الزبون','الترويج'],
  'علوم التسيير':['تسيير','إدارة','المنظمة','القيادة','الاستراتيجية','الموارد البشرية','المؤسسة'],
  'المحاسبة والمالية':['محاسبة','مالية','التمويل','البنوك','الاستثمار','الجباية','الضرائب','الميزانية']
};
export function curatedRefs(specialty, topic=''){
  let base = CURATED_BOOKS[specialty] || [];
  if(topic && base.length){
    const kws = FIELD_KEYWORDS[specialty] || [];
    const relevant = kws.some(k=>topic.includes(k));
    if(!relevant) base = [];
  }
  // كتب المنهجية ذات صلة بكل بحث جامعي (أول ثلاثة في التحليل)
  return [...base, ...CURATED_BOOKS['منهجية'].slice(0,3)].map((r,i)=>({...r,id:'cur-'+i,source:'مرجع موثق'}));
}
// مخزون موثق كامل لاستكمال مراجع البحث إلى 7–8 مراجع حقيقية عند الحاجة
export function curatedPool(specialty, topic=''){
  const relevant = curatedRefs(specialty, topic);
  const rest = [...(CURATED_BOOKS[specialty]||[]), ...CURATED_BOOKS['منهجية']]
    .map((r,i)=>({...r,id:'pool-'+i,source:'مرجع موثق'}));
  const seen=new Set();
  return [...relevant,...rest].filter(r=>{const k=(r.author+'|'+r.title).toLowerCase();
    if(seen.has(k))return false; seen.add(k); return true;});
}
