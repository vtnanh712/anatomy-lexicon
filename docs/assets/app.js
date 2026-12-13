'use strict';
async function bootstrap(){
const mainEl=document.getElementById('main');
try{
const [dataset,config]=await Promise.all([
fetch('./data/atlas.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('atlas.json '+r.status);return r.json();}).catch(async () => {
  const response = await fetch('./data/atlas-recovery.b64', {cache:'no-cache'});
  if (!response.ok) throw Error('Atlas recovery ' + response.status);
  const bytes = Uint8Array.from(atob(await response.text()), c => c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).json();
}),
fetch('./config.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}))
]);
if(!Array.isArray(dataset)||dataset.some(t=>!Array.isArray(t.groups)))throw Error('Dữ liệu sai cấu trúc.');
const linksResponse = await fetch('./data/verified-links-20261211.json');
if (!linksResponse.ok) throw Error('Atlas links ' + linksResponse.status);
const verifiedLinks = await linksResponse.json();
for (const topic of dataset) {
  const additions = verifiedLinks[topic.id];
  if (!additions) continue;
  topic.linkedRows ??= [];
  const existing = new Set(topic.linkedRows.map(row => row.key));
  topic.source.labelMap ??= [];
  for (const {label, ...row} of additions) {
    if (existing.has(row.key)) continue;
    topic.linkedRows.push(row);
    topic.source.labelMap.push({label, key:row.key, kind:'linked'});
    existing.add(row.key);
  }
  topic.source.linkedRows = topic.linkedRows.length;
}
const totalRows=dataset.flatMap(t=>t.groups).reduce((n,g)=>n+g.rows.length,0);
const termRows=dataset.flatMap(t=>t.groups).filter(g=>g.multilingual).reduce((n,g)=>n+g.rows.length,0);
const phraseRows=dataset.reduce((n,t)=>n+(t.phrases?.length??0),0);


'use strict';
const data=dataset, main=document.getElementById('main'), tabs=document.getElementById('tabs'), q=document.getElementById('query'), all=document.getElementById('all'), mode=document.getElementById('mode');
let active="dictionary", saved=new Set(), storageOK=true;
function defaultOrder(headers){
 const column=headers.find(h=>/^english(?:\s|$|\()/i.test(h.trim()))||headers.find(h=>/^tiếng anh/i.test(h.trim()))||headers[0];
 return {column,direction:1};
}
let dictionarySort=defaultOrder(['English']);
const dictionaryLocales={'English':'en','Kanji / Kana':'ja','Hiragana':'ja','Romaji':'en','Korean (Hangul)':'ko','Korean Romanization':'en','Chinese (Hanzi)':'zh-u-co-pinyin','Pinyin':'zh-Latn','Hán Việt':'vi','Hindi (Latin)':'en'};
function orderTerms(items,header,english,value,direction,locale){
 const options={sensitivity:'base',numeric:true};
 const compare=new Intl.Collator(locale||'en',options).compare;
 const tie=new Intl.Collator('en',options).compare;
 const missing=v=>!v||/^[—–-]$/.test(v);
 return items.sort((a,b)=>{
  const x=String(value(a,header)??'').trim(),y=String(value(b,header)??'').trim();
  if(missing(x)!==missing(y))return missing(x)?1:-1;
  return direction*compare(x,y)||tie(String(value(a,english)??''),String(value(b,english)??''));
 });
}
function sortDictionaryRows(rows,headers=primaryColumns,sort=dictionarySort){
 const col=headers.indexOf(sort.column);
 if(col<0)return rows;
 return orderTerms(rows,col,headers.indexOf(defaultOrder(headers).column),(item,i)=>item.r[i],sort.direction,dictionaryLocales[sort.column]||(/^english/i.test(sort.column)?'en':'vi'));
}
try{saved=new Set(JSON.parse(localStorage.getItem('anatomy-jp-atlas-stars-v1')||'[]'));}catch(e){storageOK=false;}
const norm=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/['’]/g,'').replace(/[-–]/g,' ');
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}
function match(values){let words=norm(q.value.trim()).split(/\s+/).filter(Boolean);let hay=norm(values.join(' '));return words.every(w=>hay.includes(w));}
function save(){try{localStorage.setItem('anatomy-jp-atlas-stars-v1',JSON.stringify([...saved]));}catch(e){storageOK=false;}}
function tabButtons(){tabs.replaceChildren();[{id:'dictionary',label:'Từ điển'},{id:'systems',label:'Hệ cơ quan'},{id:'regions',label:'Phân vùng'},...data.filter(t=>!numberedPlate(t)),{id:'saved',label:'☆ Đã lưu ('+saved.size+')'},{id:'flash',label:'Ôn tập Flashcard'}].forEach(t=>{let b=el('button','tab',t.label);b.type='button';b.id='tab-'+t.id;b.setAttribute('role','tab');b.setAttribute('aria-controls','main');b.setAttribute('aria-selected',String(active===t.id));b.onclick=()=>{active=t.id;dictionarySort=defaultOrder(primaryColumns);all.checked=active==='dictionary';q.value='';render();window.scrollTo({top:0,behavior:'auto'});document.getElementById('tab-'+t.id)?.scrollIntoView({block:'nearest',inline:'nearest'});};tabs.append(b);});}
function header(t){let h=el('div','intro');h.append(el('h2','',t.title));if(t.jp)h.append(el('div','jp',t.jp),el('p','reading',t.reading));if(t.desc)h.append(el('p','sub',t.desc));main.append(h);}
function notes(t){if(t.notes?.length){let n=el('aside','notes');n.append(el('h3','','Điểm cần nhớ'));t.notes.forEach(s=>n.append(el('p','',s)));main.append(n);}}
function cards(t){if(!t.intro)return;let c=el('div','kanjicards');t.intro.forEach(r=>{let b=el('div','kanjicard');b.append(el('div','big',r[0]),el('p','',r[1]),el('p','small',r[2]));c.append(b);});main.append(c);}

const primaryColumns=["English","Kanji / Kana","Hiragana","Romaji","Korean (Hangul)","Korean Romanization","Chinese (Hanzi)","Pinyin","Hán Việt","Hindi (Latin)"];
const columnKey='anatomy-lexicon-columns-v1';
let visibleColumns=new Set(primaryColumns);
try{const old=JSON.parse(localStorage.getItem(columnKey)||'null');if(Array.isArray(old)){const kept=primaryColumns.filter(h=>old.includes(h));if(kept.length)visibleColumns=new Set(kept);}}catch(e){}
function setupColumnPicker(){
 const root=document.getElementById('column-picker'),panel=document.getElementById('column-panel'),summary=document.getElementById('column-summary');if(!root||!panel||!summary)return;
 function update(){summary.textContent='Cột hiển thị ('+visibleColumns.size+'/'+primaryColumns.length+')';panel.replaceChildren();const actions=el('div','column-actions');panel.append(actions);
 function apply(items){visibleColumns=new Set(items);persist();update();render();}
 function persist(){try{localStorage.setItem(columnKey,JSON.stringify([...visibleColumns]));}catch(e){}}
 for(const [name,items] of [['Tất cả',primaryColumns],['Anh – Nhật',['English','Kanji / Kana','Hiragana','Romaji','Hán Việt']],['Anh – Hàn',['English','Korean (Hangul)','Korean Romanization']],['Anh – Trung',['English','Chinese (Hanzi)','Pinyin','Hán Việt']],['Anh – Hindi',['English','Hindi (Latin)']],['Anh – Hán Việt',['English','Hán Việt']]]){const btn=el('button','',name);btn.type='button';btn.onclick=()=>apply(items);actions.append(btn);}
 const note=el('p','small','Chọn tối thiểu một cột. Cột Lưu là chức năng riêng; không ảnh hưởng Flashcard hoặc tìm kiếm.');panel.append(note);
 for(const h of primaryColumns){const label=el('label');const cb=el('input');cb.type='checkbox';cb.checked=visibleColumns.has(h);cb.disabled=cb.checked&&visibleColumns.size===1;cb.onchange=()=>{if(cb.checked)visibleColumns.add(h);else if(visibleColumns.size>1)visibleColumns.delete(h);persist();update();render();};label.append(cb,document.createTextNode(h));panel.append(label);}
 }
 update();document.addEventListener('click',e=>{if(root.open&&!root.contains(e.target))root.open=false;});root.addEventListener('keydown',e=>{if(e.key==='Escape'){root.open=false;summary.focus();}});
}

function languageOf(h){return ['Kanji','Kanji / Kana','Hiragana','Romaji'].includes(h)?'jp':h.startsWith('Korean')?'ko':['Chinese (Hanzi)','Pinyin'].includes(h)?'zh':h==='Hindi (Latin)'?'hi':null;}
function mask(header){if(mode.value==='hv'&&header==='Hán Việt')return true;if(mode.value==='hi'&&header==='Hindi (Latin)')return true;if(mode.value==='ko'&&languageOf(header)==='ko'||mode.value==='zh'&&languageOf(header)==='zh')return true;return (mode.value==='en'&&header==='English')||(mode.value==='jp'&&['Kanji','Kanji / Kana','Hiragana','Romaji'].includes(header))||(mode.value==='reading'&&['Hiragana','Romaji','Korean Romanization','Pinyin'].includes(header));}
function masked(parent,text,hidden){let span=el('span','answer',text);parent.append(span);if(hidden){parent.classList.add('masked');let b=el('button','reveal','Hiện');b.type='button';b.onclick=()=>{parent.classList.add('revealed');};parent.append(b);}}
function starButton(key){let b=el('button','starbtn',saved.has(key)?'★':'☆');b.type='button';b.setAttribute('aria-pressed',String(saved.has(key)));b.setAttribute('aria-label',saved.has(key)?'Bỏ lưu thuật ngữ':'Lưu thuật ngữ');b.onclick=()=>{if(saved.has(key))saved.delete(key);else saved.add(key);save();if(active==='saved'){render();}else{b.textContent=saved.has(key)?'★':'☆';b.setAttribute('aria-pressed',String(saved.has(key)));b.setAttribute('aria-label',saved.has(key)?'Bỏ lưu thuật ngữ':'Lưu thuật ngữ');let s=document.getElementById('tab-saved');if(s)s.textContent='☆ Đã lưu ('+saved.size+')';}};return b;}
function entries(t,g,onlySaved=false){return g.rows.map((r,i)=>({r,key:g.id+'-'+i})).filter(x=>(!onlySaved||saved.has(x.key))&&match([...x.r,t.title,g.title]));}
function speakTerm(value,locale,status){if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){status.textContent='Thiết bị hoặc trình xem Space chưa hỗ trợ phát âm.';return;}const synth=window.speechSynthesis,voices=synth.getVoices(),voice=voices.find(v=>v.lang.toLowerCase().startsWith(locale.toLowerCase()));if(voices.length&&!voice){status.textContent='Chưa có giọng '+locale+' trên thiết bị.';return;}try{const u=new SpeechSynthesisUtterance(value);u.lang=locale;if(voice)u.voice=voice;u.rate=.85;u.onerror=()=>{status.textContent='Không phát được âm thanh trên thiết bị.';};u.onstart=()=>{status.textContent='Đang đọc '+value;};synth.cancel();synth.speak(u);}catch(e){status.textContent='Không phát được âm thanh.';}}
function hindiAudio(container,value,status){
 if(!value?.trim()||/^[—–-]$/.test(value.trim()))return;
 const button=el('button','audio','▶');
 button.type='button';
 button.setAttribute('aria-label','Nghe tiếng Hindi: '+value);
 button.onclick=()=>speakTerm(value,'hi-IN',status);
 container.append(button);
}
function table(t,g,rows){if(!rows.length)return;let section=el('section','section');section.id=g.id;if(g.id!=='dictionary-alphabetical'){let title=el('h3','',g.title);title.append(el('span','count',rows.length+' mục'));section.append(title);}let box=el('div','tablebox'),tbl=el('table',g.multilingual?'multi':'legacy'),thead=el('thead'),tr=el('tr');const columns=g.headers.map((header,i)=>({header,i})).filter(c=>!g.multilingual||visibleColumns.has(c.header));if(g.multilingual&&columns.length<primaryColumns.length){tbl.classList.add('multi-compact');box.classList.add('tablebox-compact');}
 const dictionary=g.id==='dictionary-alphabetical';
 const sortable=g.headers.length>0;
 const sort=dictionary?dictionarySort:defaultOrder(g.headers);
 if(sortable)rows=sortDictionaryRows([...rows],g.headers,sort);
 const controls=[];
 function paint(){
  for(const {header,th,btn} of controls){
   const current=sort.column===header,asc=sort.direction===1;
   th.setAttribute('aria-sort',current?(asc?'ascending':'descending'):'none');
   btn.textContent=header+' '+(current?(asc?'↓':'↑'):'↕');
   btn.title='Sắp xếp '+header+(current&&asc?' giảm dần':' tăng dần');
   btn.setAttribute('aria-label',btn.title);
  }
 }
 columns.forEach(({header})=>{
  const th=el('th','',sortable?'':header);th.scope='col';
  if(sortable){
   const btn=el('button','dictionary-sort');btn.type='button';
   btn.style.cssText='font:inherit;color:inherit;background:transparent;border:0;cursor:pointer;padding:4px 0;text-align:left;white-space:normal;';
   btn.onclick=()=>{
    sort.direction=sort.column===header?-sort.direction:1;sort.column=header;
    sortDictionaryRows(rows,g.headers,sort);
    const left=box.scrollLeft;
    const fragment=document.createDocumentFragment();
    for(const item of rows)fragment.append(nodes.get(item));
    body.append(fragment);box.scrollLeft=left;box.scrollTop=0;paint();
   };
   controls.push({header,btn,th});th.append(btn);
  }
  tr.append(th);
 });
 paint();
 const nodes=new Map();
 let th=el('th','star','Lưu');th.scope='col';tr.append(th);thead.append(tr);tbl.append(thead);let body=el('tbody'),status=el('p','audio-status','');status.setAttribute('role','status');rows.forEach(item=>{const {r,key}=item;let tr=el('tr');nodes.set(item,tr);columns.forEach(({header:hd,i})=>{const cls=hd==='English'?'en':hd.startsWith('Kanji')||hd==='Korean (Hangul)'||hd==='Chinese (Hanzi)'?'jp':hd==='Hiragana'?'kana':hd==='Romaji'||hd==='Korean Romanization'||hd==='Pinyin'||hd==='Hindi (Latin)'?'romaji':'';let td=el('td',cls);masked(td,r[i]||'—',mask(hd));if(g.multilingual&&['English','Kanji / Kana','Korean (Hangul)','Chinese (Hanzi)'].includes(hd)&&r[i]&&mode.value==='none'){let button=el('button','audio','▶');button.type='button';button.setAttribute('aria-label','Nghe '+hd);button.onclick=()=>speakTerm(hd==='Kanji / Kana'?r[2]:r[i],hd==='English'?'en':hd==='Kanji / Kana'?'ja':hd==='Korean (Hangul)'?'ko':'zh-CN',status);td.append(button);}if(g.multilingual&&hd==='Hindi (Latin)'&&!mask(hd))hindiAudio(td,r[i],status);tr.append(td);});let td=el('td','star');td.append(starButton(key));tr.append(td);body.append(tr);});tbl.append(body);box.append(tbl);section.append(box,status);main.append(section);}
function phrase(p,i,onlySaved,preMatched=false){let key='phrase-'+i;if((onlySaved&&!saved.has(key))||(!preMatched&&!match(p)))return 0;let b=el('article','phrase');let top=el('div','tag',p[0]);top.append(starButton(key));b.append(top);let h=el('h3');masked(h,p[1],mode.value==='en');b.append(h);let jp=el('p','jp');masked(jp,p[2],mode.value==='jp');b.append(jp);let kana=el('p','small');masked(kana,p[3],mode.value==='jp'||mode.value==='reading');b.append(kana);let rom=el('p','romaji');masked(rom,p[4],mode.value==='jp'||mode.value==='reading');b.append(rom,el('p','vi',p[5]));if(p[6]){const hi=el('p','romaji');masked(hi,'Hindi: '+p[6],mode.value==='hi');b.append(hi);if(mode.value!=='hi'){const status=el('p','audio-status');status.setAttribute('role','status');hindiAudio(hi,p[6],status);b.append(status);}}main.append(b);return 1;}

const taxonomy={systems:[["skeletal","Hệ Xương khớp"],["muscular","Hệ Cơ"],["nervous","Hệ Thần kinh"],["circulatory","Hệ Tuần hoàn"],["respiratory","Hệ Hô hấp"],["digestive","Hệ Tiêu hóa"],["urinary","Hệ Tiết niệu"],["reproductive","Hệ Sinh dục"],["endocrine","Hệ Nội tiết"],["sensory","Giác quan - Da"]],regions:[["head","Đầu - Mặt - Cổ"],["thorax","Ngực"],["abdomen","Bụng"],["back","Lưng"],["upper","Chi trên"],["lower","Chi dưới"],["perineum","Đáy chậu"]]};
let classSelection={systems:{category:'all',other:'all',plate:'all',full:false},regions:{category:'all',other:'all',plate:'all',full:false}};
function plateCode(t){return (String(t.label||'').match(/^\s*((?:BP\s*)?\d+)\s*·/i)||[])[1]?.replace(/^BP\s*/i,'BP ')||'';}
function numberedPlate(t){return !!plateCode(t);}
function plateRank(code){const s=String(code);return /^BP/i.test(s)?10000+Number(s.replace(/^BP\s*/i,'')):Number(s)||0;}
function plateNumber(t){return plateRank(plateCode(t));}
function renderClassification(){
 const axis=active==='systems'?'systems':'regions',other=axis==='systems'?'regions':'systems',state=classSelection[axis];
 const plates=data.filter(numberedPlate).sort((a,b)=>plateNumber(a)-plateNumber(b));
 const groupMap=new Map(data.flatMap(t=>t.groups.map(g=>[g.id,g])));
 const records=plates.flatMap(t=>{
   const own=t.groups.filter(g=>g.multilingual).flatMap(g=>g.rows.map((r,i)=>({t,g,r,key:g.id+'-'+i,c:g.classification?.[i]??{systems:[],regions:[]}})));
   const linked=t.linkedRows||[];
   const linkedGroup={id:t.id+'-linked',title:'Cấu trúc tham chiếu từ Plate khác',headers:['English','Kanji / Kana','Hiragana','Romaji','Korean (Hangul)','Korean Romanization','Chinese (Hanzi)','Pinyin','Hán Việt','Hindi (Latin)'],multilingual:true};
   const refs=linked.flatMap(ref=>{const src=groupMap.get(ref.group);if(!src)return [];const ix=Number(ref.key.slice(src.id.length+1));return src.rows[ix]?[{t,g:linkedGroup,r:primaryColumns.map(h=>src.rows[ix][src.headers.indexOf(h)]||''),key:ref.key,c:ref.classification??src.classification?.[ix]??{systems:[],regions:[]}}]:[];});
   return [...own,...refs];
 });
 header({title:axis==='systems'?'Hệ cơ quan':'Phân vùng',desc:'Chọn danh mục → chọn Plate. Có thể xem riêng các cấu trúc phù hợp hoặc mở toàn bộ Plate. Các bản ghi gốc được dùng chung.'});
 const panel=el('section','classification-panel');main.append(panel);
 const eligible=records.filter(x=>state.other==='all'||x.c[other].includes(state.other));
 const label=el('label','control',other==='systems'?'Lọc thêm theo hệ cơ quan: ':'Lọc thêm theo phân vùng: ');
 const sel=el('select');[['all','Tất cả'],...taxonomy[other]].forEach(([id,name])=>{let o=el('option','',name);o.value=id;sel.append(o)});sel.value=state.other;sel.onchange=()=>{state.other=sel.value;state.plate='all';state.full=false;render()};label.append(sel);panel.append(label);
 const nav=el('div','classification-menu');panel.append(nav);
 const categoryMatch=(x,id)=>id==='all'?true:id==='unclassified'?!x.c[axis].length:x.c[axis].includes(id);
 [['all','Tất cả'],...taxonomy[axis],['unclassified','Chưa phân loại']].forEach(([id,name])=>{const n=eligible.filter(x=>categoryMatch(x,id)).length;const button=el('button','tab',name+' ('+n+')');button.type='button';button.setAttribute('aria-pressed',String(state.category===id));button.onclick=()=>{state.category=id;state.plate='all';state.full=false;render()};nav.append(button)});
 const matching=eligible.filter(x=>categoryMatch(x,state.category));
 const available=plates.filter(t=>matching.some(x=>x.t.id===t.id));
 if(state.plate!=='all'&&!available.some(t=>t.id===state.plate)){state.plate='all';state.full=false;}
 const plateBox=el('div','plate-selector');panel.append(plateBox);
 const plateLabel=el('label','control','Chọn trang Atlas (Plate): ');
 const plateSelect=el('select');plateSelect.setAttribute('aria-label','Chọn trang Atlas');
 const opt=el('option','','Tất cả Plate phù hợp ('+available.length+')');opt.value='all';plateSelect.append(opt);
 available.forEach(t=>{const o=el('option','',t.label+' ('+matching.filter(x=>x.t.id===t.id).length+' dòng)');o.value=t.id;plateSelect.append(o);});
 plateSelect.value=state.plate;plateSelect.onchange=()=>{state.plate=plateSelect.value;state.full=false;render()};plateLabel.append(plateSelect);plateBox.append(plateLabel);
 if(state.plate!=='all'){const fullLabel=el('label','control');const check=el('input');check.type='checkbox';check.checked=state.full;check.onchange=()=>{state.full=check.checked;render()};fullLabel.append(check,document.createTextNode(' Xem toàn bộ Plate (bỏ lọc hệ/vùng)'));plateBox.append(fullLabel);}
 const filtered=(state.full&&state.plate!=='all'?records:matching).filter(x=>(state.plate==='all'||x.t.id===state.plate)&&match([...x.r,x.t.title,x.t.label,x.g.title]));
 const single=state.plate!=='all',topic=single?plates.find(t=>t.id===state.plate):null;
 if(topic){header(topic);if(!q.value.trim()){cards(topic);notes(topic);}}
 main.append(el('p','resultline',filtered.length+' dòng thuật ngữ phù hợp'+(state.full?' · Đang xem toàn bộ Plate':'')+' · Có thể có tham chiếu chung giữa các Plate'));
 if(!filtered.length&&!topic){main.append(el('div','empty','Chưa có thuật ngữ phù hợp trong danh mục này.'));return;}
 for(const t of plates){
   if(single&&t.id!==state.plate)continue;
   const rows=filtered.filter(x=>x.t.id===t.id);
   if(!rows.length&&!(single&&state.full))continue;
   if(!single){const heading=el('h2','resultgroup',t.title+' · Plate '+plateCode(t));main.append(heading);const open=el('button','tab','Mở Plate '+plateCode(t));open.type='button';open.onclick=()=>{state.plate=t.id;state.full=false;render();};main.append(open);}
   const groups=[...new Map(rows.map(x=>[x.g.id,x.g])).values()];
   for(const g of groups){const list=rows.filter(x=>x.g.id===g.id);if(list.length)table(t,g,list);}
   if(single&&state.full){for(const g of t.groups.filter(g=>!g.multilingual)){const list=entries(t,g,false);if(list.length)table(t,g,list);}}
 }
 if(!filtered.length&&topic&&!state.full)main.append(el('div','empty','Không tìm thấy thuật ngữ phù hợp trong Plate này.'));
}


let rootView={group:'all',key:'',component:'',legacy:false};
function renderRoots(){
 const base=data.find(t=>t.id==='vocab'),topic=data.find(t=>t.id==='kanji');if(!base||!topic){main.append(el('p','empty','Chưa có dữ liệu gốc Kanji.'));return;}
 const glossary=topic.rootGlossary||{};
 header({title:'Gốc Kanji',desc:'Học thành tố Hán tự theo Từ vựng nền · Chọn từ hoặc chữ để tìm các thuật ngữ cùng gốc.'});
 const nav=el('div','root-nav');main.append(nav);
 const legacy=el('button','tab',rootView.legacy?'Quay về từ vựng nền':'Chuyên đề 神経');legacy.type='button';legacy.onclick=()=>{rootView.legacy=!rootView.legacy;render()};nav.append(legacy);
 if(rootView.legacy){cards(topic);for(const g of topic.groups){const rows=entries(topic,g,false);if(rows.length)table(topic,g,rows);}return;}
 const han=s=>[...new Set([...String(s||'')].filter(c=>/\p{Script=Han}/u.test(c)))];
 const aliases=c=>c==='靱'?['靱','靭']:c==='殿'?['殿','臀']:[c];
 const contains=(s,term)=>{if(!term)return false;if(s.includes(term))return true;return term.length===1&&aliases(term).some(x=>s.includes(x));};
 const record=(t,g,r,i)=>({t,g,r,key:g.id+'-'+i,jp:r[g.headers.indexOf('Kanji / Kana')]||r[1]||''});
 const allRows=data.flatMap(t=>t.groups.filter(g=>g.multilingual).flatMap(g=>g.rows.map((r,i)=>record(t,g,r,i))));
 const baseRows=base.groups.filter(g=>g.multilingual).flatMap(g=>g.rows.map((r,i)=>record(base,g,r,i)));
 function rootValues(x){return [x.g.title,...x.r,...han(x.jp).flatMap(c=>[glossary[c]?.hv||'',glossary[c]?.meaning||''])]}
 const groups=[['all','Tất cả'],...base.groups.filter(g=>g.multilingual).map(g=>[g.id,g.title])];
 const groupLabel=el('label','control','Nhóm: '),groupSelect=el('select');for(const [id,label] of groups){const o=el('option','',label+' ('+baseRows.filter(x=>id==='all'||x.g.id===id).length+')');o.value=id;groupSelect.append(o)}groupSelect.value=rootView.group;groupSelect.onchange=()=>{rootView.group=groupSelect.value;rootView.key='';rootView.component='';render()};groupLabel.append(groupSelect);nav.prepend(groupLabel);
 const items=baseRows.filter(x=>(rootView.group==='all'||x.g.id===rootView.group)&&match(rootValues(x)));
 if(!items.length){main.append(el('p','empty','Không tìm thấy gốc từ phù hợp.'));return;}
 if(!items.some(x=>x.key===rootView.key)){rootView.key=items[0].key;rootView.component='';}
 const selected=items.find(x=>x.key===rootView.key);
 const layout=el('div','root-layout'),catalog=el('div','root-catalog'),detail=el('section','root-detail');layout.append(catalog,detail);main.append(layout);
 catalog.append(el('p','root-caption',items.length+' từ vựng nền'));
 for(const item of items){const btn=el('button','root-item');btn.type='button';btn.setAttribute('aria-pressed',String(item.key===rootView.key));btn.append(el('strong','root-jp',item.jp),el('span','root-en',item.r[0]));btn.onclick=()=>{rootView.key=item.key;rootView.component='';render()};catalog.append(btn);}
 const g=selected.g,r=selected.r;const value=h=>r[g.headers.indexOf(h)]||'';
 detail.append(el('div','root-main-jp',selected.jp),el('h3','',r[0]),el('p','reading',value('Hiragana')+' · '+value('Romaji')));
 const parts=han(selected.jp),cardsBox=el('div','root-components');
 for(const c of parts){const info=glossary[c];const tile=el('button','root-component');tile.type='button';tile.setAttribute('aria-pressed',String(rootView.component===c));tile.append(el('strong','root-char',c),el('span','root-hv',info?.hv||'—'),el('span','root-meaning',info?.meaning||'Chưa bổ sung nghĩa'));tile.onclick=()=>{rootView.component=rootView.component===c?'':c;render()};cardsBox.append(tile);}
 if(parts.length)detail.append(cardsBox);
 const relatedTitle=el('div','root-related');detail.append(relatedTitle);
 const root=rootView.component||selected.jp;const use=el('p','',rootView.component?'Thuật ngữ chứa chữ '+root:'Thuật ngữ chứa '+root);relatedTitle.append(use);
 const choices=allRows.filter(x=>x.key!==selected.key&&contains(x.jp,root));const seen=new Set();const related=choices.filter(x=>{const k=x.r[0].toLowerCase()+'|'+x.jp;if(seen.has(k))return false;seen.add(k);return true;}).sort((a,b)=>Number(numberedPlate(b.t))-Number(numberedPlate(a.t))||a.r[0].localeCompare(b.r[0]));
 if(!related.length&&parts.length>1&&!rootView.component)detail.append(el('p','small','Chọn một chữ phía trên để mở rộng các thuật ngữ liên quan.'));
 detail.append(el('p','resultline',related.length+' thuật ngữ liên quan'));
 if(related.length){const rows=related.map(x=>({r:primaryColumns.map(h=>x.r[x.g.headers.indexOf(h)]||''),key:x.key}));table(topic,{id:'root-linked-'+selected.key,title:'Các từ cùng gốc trong Từ điển',headers:primaryColumns,multilingual:true},rows);}
}


let phraseFilter={system:'all',region:'all',plate:'all'};
function renderPhrases(){
 const t=data.find(t=>t.id==='phrases');if(!t)return;
 header({title:'Mẫu câu',desc:'Chọn hệ cơ quan và phân vùng để luyện mẫu câu giải phẫu.'});
 const records=(t.phrases||[]).map((p,i)=>({p,i,c:t.phraseClassification?.[i]||{systems:[],regions:[],plate:''}}));
 const systems=[['all','Tất cả hệ cơ quan'],...taxonomy.systems,['unclassified','<chưa chọn hệ cơ quan>']];
 const regions=[['all','Tất cả phân vùng'],...taxonomy.regions];
 const check=(values,id)=>id==='all'||(id==='unclassified'?!(values||[]).length:(values||[]).includes(id));
 const matchRecord=x=>match([...x.p,...taxonomy.systems.filter(([id])=>x.c.systems?.includes(id)).map(a=>a[1]),...taxonomy.regions.filter(([id])=>x.c.regions?.includes(id)).map(a=>a[1]),'Plate '+(x.c.plate||'')]);
 const panel=el('section','phrase-filter');main.append(panel);
 function select(title,options,current,onchange){
  const label=el('label','phrase-filter-field');label.append(el('span','',title));const s=el('select');s.setAttribute('aria-label',title);for(const [id,name,count] of options){let o=el('option','',name+(count!==undefined?' ('+count+')':''));o.value=id;s.append(o);}s.value=current;s.onchange=()=>onchange(s.value);label.append(s);panel.append(label);
 }
 select('Hệ cơ quan',systems.map(([id,name])=>[id,name,records.filter(x=>check(x.c.systems,id)).length]),phraseFilter.system,value=>{phraseFilter.system=value;phraseFilter.plate='all';render();});
 select('Phân vùng',regions.map(([id,name])=>[id,name,records.filter(x=>check(x.c.regions,id)).length]),phraseFilter.region,value=>{phraseFilter.region=value;phraseFilter.plate='all';render();});
 const matching=records.filter(x=>check(x.c.systems,phraseFilter.system)&&check(x.c.regions,phraseFilter.region));
 const plateIds=[...new Set(matching.map(x=>String(x.c.plate||'')).filter(Boolean))].sort((a,b)=>plateRank(a)-plateRank(b));
 if(phraseFilter.plate!=='all'&&!plateIds.includes(phraseFilter.plate))phraseFilter.plate='all';
 select('Trang Atlas (Plate)',[['all','Tất cả Plate',matching.length],...plateIds.map(id=>[id,'Plate '+id,matching.filter(x=>String(x.c.plate)===id).length])],phraseFilter.plate,value=>{phraseFilter.plate=value;render();});
 const reset=el('button','phrase-reset','Đặt lại');reset.type='button';reset.onclick=()=>{phraseFilter={system:'all',region:'all',plate:'all'};q.value='';render()};panel.append(reset);
 const result=matching.filter(x=>(phraseFilter.plate==='all'||String(x.c.plate)===phraseFilter.plate)&&matchRecord(x));
 main.append(el('p','resultline',result.length+' / '+records.length+' mẫu câu'));
 if(!result.length){main.append(el('div','empty','Chưa có mẫu câu phù hợp với lựa chọn này.'));return;}
 for(const x of result){if(!phrase(x.p,x.i,false,true))continue;const card=main.lastElementChild;const line=el('div','phrase-tags');if(x.c.plate)line.append(el('span','phrase-chip','Plate '+x.c.plate));for(const [id,name] of taxonomy.systems)if(x.c.systems?.includes(id))line.append(el('span','phrase-chip',name));for(const [id,name] of taxonomy.regions)if(x.c.regions?.includes(id))line.append(el('span','phrase-chip',name));if(!x.c.systems?.length)line.append(el('span','phrase-chip','Chưa chọn hệ cơ quan'));card.append(line);}
}

function renderDictionary(){
 header({title:'Từ điển giải phẫu đa ngôn ngữ',desc:'Mặc định English A → Z. Bấm tiêu đề cột để đổi thứ tự tăng hoặc giảm.'});
 const rows=data.flatMap(t=>t.groups.filter(g=>g.multilingual).flatMap(g=>entries(t,g).map(x=>({key:x.key,r:primaryColumns.map(h=>x.r[g.headers.indexOf(h)]||'')}))));
 main.append(el('div','resultline',rows.length+' mục'+(q.value.trim()?' phù hợp với tìm kiếm':'')+(mode.value!=='none'?' · Nhấn “Hiện” để kiểm tra đáp án.':'')),el('p','mobilehint','Vuốt ngang bảng để xem đủ các cột.'));
 if(!rows.length){main.append(el('div','empty','Không tìm thấy kết quả. Thử từ ngắn hơn.'));return;}
 table(null,{id:'dictionary-alphabetical',title:'',headers:primaryColumns,multilingual:true},rows);
}
function render(){tabButtons();main.replaceChildren();main.setAttribute('aria-labelledby','tab-'+active);document.querySelector('.controls').style.display=['contribute','flash'].includes(active)?'none':'';if(active==='contribute'){renderContribution();return;}if(active==='flash'){renderFlash();return;}if(active==='systems'||active==='regions'){renderClassification();return;}if(active==='dictionary'){renderDictionary();return;}if(active==='kanji'&&!(all.checked&&q.value.trim())){renderRoots();return;}if(active==='phrases'&&!(all.checked&&q.value.trim())){renderPhrases();return;}let global=active==='dictionary'||(all.checked&&q.value.trim()), onlySaved=active==='saved', single=!global&&!onlySaved, list=single?data.filter(t=>t.id===active):data;let total=0;let line=el('div','resultline');if(single){let t=list[0];header(t);if(!q.value.trim()){cards(t);notes(t);if(t.groups.length){let jump=el('div','jump');t.groups.forEach(g=>{let a=el('a','',g.title);a.href='#'+g.id;jump.append(a);});main.append(jump);}}}else header({title:onlySaved?'Thuật ngữ và mẫu câu đã lưu':active==='dictionary'?'Từ điển giải phẫu đa ngôn ngữ':'Kết quả tìm kiếm toàn bộ',desc:onlySaved?'Nhấn ★ để bỏ lưu. '+(!storageOK?'Trình duyệt hiện không hỗ trợ lưu lâu dài.':''):active==='dictionary'?'':'Tìm kiếm trên tất cả chủ đề.'});main.append(line,el('p','mobilehint','Vuốt ngang bảng để xem đủ các cột.'));
list.forEach(t=>{let groups=t.groups.filter(g=>active!=='dictionary'||g.multilingual).map(g=>[g,entries(t,g,onlySaved)]).filter(x=>x[1].length);let ps=active==='dictionary'?[]:t.phrases?.map((p,i)=>[p,i]).filter(([p,i])=>(!onlySaved||saved.has('phrase-'+i))&&match(p))||[];if(!groups.length&&!ps.length)return;if(!single)main.append(el('h2','resultgroup',t.title));groups.forEach(([g,rows])=>{table(t,g,rows);total+=rows.length;});ps.forEach(([p,i])=>total+=phrase(p,i,onlySaved));});if(single&&active==='brain149'){const t=data.find(x=>x.id==='brain149');const linked=t.linkedRows.flatMap(ref=>{const g=data.flatMap(x=>x.groups).find(x=>x.id===ref.group);if(!g)return [];const ix=Number(ref.key.slice(g.id.length+1));const row=g.rows[ix];return row&&match([...row,t.title,'Đã có trong Atlas'])?[{r:primaryColumns.map(h=>row[g.headers.indexOf(h)]||''),key:ref.key}]:[];});if(linked.length){table(t,{id:'brain149-linked',title:'Các động mạch đã có – tham chiếu bản ghi gốc',headers:['English','Kanji / Kana','Hiragana','Romaji','Korean (Hangul)','Korean Romanization','Chinese (Hanzi)','Pinyin','Hán Việt','Hindi (Latin)'],multilingual:true},linked);total+=linked.length;}}line.textContent=total+' mục'+(q.value.trim()?' phù hợp với tìm kiếm':'')+(mode.value!=='none'?' · Nhấn “Hiện” để kiểm tra đáp án.':'');if(!total)main.append(el('div','empty',onlySaved&&!q.value?'Chưa có mục đã lưu. Nhấn ☆ bên cạnh thuật ngữ để lưu.':'Không tìm thấy kết quả. Thử từ ngắn hơn hoặc bật “Tất cả tab”.'));}



let flashState={from:0,to:1,position:0,revealed:false,system:'all',region:'all',topic:'all',known:0,seen:0};
function flashRecords(){
 const groupMap=new Map(data.flatMap(t=>t.groups.map(g=>[g.id,g])));
 const record=(t,g,r,i)=>({topic:t.id,key:g.id+'-'+i,row:primaryColumns.map(h=>r[g.headers.indexOf(h)]||''),c:g.classification?.[i]||{systems:[],regions:[]}});
 return data.flatMap(t=>{
 const own=t.groups.filter(g=>g.multilingual).flatMap(g=>g.rows.map((r,i)=>record(t,g,r,i)));
 const linked=(t.linkedRows||[]).flatMap(ref=>{const g=groupMap.get(ref.group);if(!g?.multilingual)return [];const i=Number(ref.key.slice(g.id.length+1));return g.rows[i]?[{...record(t,g,g.rows[i],i),c:ref.classification??g.classification?.[i]??{systems:[],regions:[]}}]:[];});
 return [...own,...linked];
 });
}
function flashMatches(values,id){return id==='all'||(id==='unclassified'?!(values||[]).length:(values||[]).includes(id));}
function flashPool(records,s){
 const seen=new Set(),pool=[];
 for(const x of records){if(!flashMatches(x.c.systems,s.system)||!flashMatches(x.c.regions,s.region)||(s.topic!=='all'&&x.topic!==s.topic))continue;const row=x.row;if(!row[s.from]||!row[s.to])continue;const k=row[0].toLowerCase()+'|'+row[1];if(seen.has(k))continue;seen.add(k);pool.push(x);}
 return pool;
}
function renderFlash(){
 const s=flashState,records=flashRecords(),labels=['English','Kanji / Kana','Hiragana','Romaji','Korean (Hangul)','Korean Romanization','Chinese (Hanzi)','Pinyin','Hán Việt','Hindi (Latin)'];
 const wrap=el('section','contrib');main.append(wrap);wrap.append(el('h2','','Ôn tập Flashcard'),el('p','sub','Chọn hệ cơ quan, phân vùng và hai mặt thẻ.'));
 const ctrl=el('div','contrib-panel'),grid=el('div','flash-filter-grid');ctrl.append(grid);wrap.append(ctrl);
 function resetSession(){s.position=0;s.revealed=false;s.known=0;s.seen=0;}
 function select(label,options,value,handler){const l=el('label','flash-filter-field'),x=el('select');l.append(el('span','',label));x.setAttribute('aria-label',label);for(const [v,n] of options){const o=el('option','',n);o.value=String(v);x.append(o);}x.value=String(value);x.onchange=()=>{handler(x.value);resetSession();renderFlashReplace();};l.append(x);grid.append(l);return x;}
 const systems=[['all','Tất cả hệ cơ quan'],...taxonomy.systems,['unclassified','<chưa chọn hệ cơ quan>']];
 const regions=[['all','Tất cả phân vùng'],...taxonomy.regions];
 function count(overrides){return flashPool(records,{...s,...overrides}).length;}
 select('Hệ cơ quan',systems.map(([id,name])=>[id,name+' ('+count({system:id,topic:'all'})+')']),s.system,v=>{s.system=v;s.topic='all';});
 select('Phân vùng',regions.map(([id,name])=>[id,name+' ('+count({region:id,topic:'all'})+')']),s.region,v=>{s.region=v;s.topic='all';});
 const available=data.filter(t=>t.groups.some(g=>g.multilingual)&&count({topic:t.id})>0).sort((a,b)=>Number(numberedPlate(b))-Number(numberedPlate(a))||(numberedPlate(a)&&numberedPlate(b)?plateNumber(a)-plateNumber(b):0));
 if(s.topic!=='all'&&!available.some(t=>t.id===s.topic)){s.topic='all';resetSession();}
 select('Trang Atlas / Chủ đề',[['all','Tất cả ('+count({topic:'all'})+')'],...available.map(t=>[t.id,t.label+' ('+count({topic:t.id})+')'])],s.topic,v=>{s.topic=v;});
 select('Mặt trước',labels.map((v,i)=>[i,v]),s.from,v=>{s.from=Number(v);if(s.from===s.to)s.to=(s.from+1)%labels.length;});
 select('Mặt sau',labels.map((v,i)=>[i,v]),s.to,v=>{s.to=Number(v);if(s.to===s.from)s.from=(s.to+1)%labels.length;});
 const reset=el('button','flash-reset','Đặt lại bộ lọc');reset.type='button';reset.onclick=()=>{s.system='all';s.region='all';s.topic='all';resetSession();renderFlashReplace()};grid.append(reset);
 const pool=flashPool(records,s);
 wrap.append(el('p','resultline',pool.length+' thẻ phù hợp'));
 if(!pool.length){wrap.append(el('div','empty','Chưa có thuật ngữ phù hợp với lựa chọn này.'));return;}
 s.position=Math.max(0,Math.min(s.position,pool.length-1));const current=pool[s.position],row=current.row;
 const card=el('div','contrib-panel flashcard');wrap.append(card);
 const status=el('p','audio-status');status.setAttribute('role','status');
 function face(index,style){const side=el('div',style,row[index]);if(labels[index]==='Hindi (Latin)')hindiAudio(side,row[index],status);return side;}
 card.append(el('p','sub','Thẻ '+(s.position+1)+' / '+pool.length+' · '+labels[s.from]),face(s.from,'flash-front'));
 const flip=()=>{s.revealed=!s.revealed;renderFlashReplace();};
 if(s.revealed)card.append(el('p','sub',labels[s.to]),face(s.to,'flash-back'));
 card.append(status);
 const buttons=el('div','contrib-actions');card.append(buttons);
 function button(label,handler,cls=''){const b=el('button',cls,label);b.type='button';b.onclick=handler;buttons.append(b);}
 function step(dir){s.position=(s.position+dir+pool.length)%pool.length;s.revealed=false;renderFlashReplace();}
 button('← Trước',()=>step(-1));button(s.revealed?'Ẩn đáp án':'Hiện đáp án',flip,'contrib-primary');button('Tiếp →',()=>step(1));
 if(s.revealed){button('Chưa nhớ',()=>{s.seen++;step(1);});button('Đã nhớ',()=>{s.known++;s.seen++;step(1);});}
 card.append(el('p','sub','Đánh giá trong phiên: '+s.known+' / '+s.seen+' đã nhớ.'));
}
function renderFlashReplace(){main.replaceChildren();renderFlash();}

let contributionDraft={file:null,objectURL:'',book:'Netter – Atlas of Human Anatomy',plate:'',region:'',note:''};
function renderContribution(){
const c=el('section','contrib');main.append(c);
c.append(el('h2','','Đóng góp hình ảnh'),el('p','sub','Chụp hoặc chọn một trang atlas. Ảnh chỉ xem trước trên thiết bị, không tự động tải lên.'));
const box=el('div','contrib-panel');c.append(box);
const input=el('input');input.type='file';input.accept='image/*';input.setAttribute('aria-label','Chọn ảnh atlas');
const cam=el('input');cam.type='file';cam.accept='image/*';cam.setAttribute('capture','environment');cam.setAttribute('aria-label','Chụp ảnh atlas');
box.append(el('p','','Chọn ảnh'),input,el('p','','Chụp ảnh (trên thiết bị hỗ trợ)'),cam);
const preview=el('div','contrib-preview');box.append(preview);let url='';
function show(e){if(url)URL.revokeObjectURL(url);preview.replaceChildren();const f=e.target.files[0];if(!f)return;if(f.type&&!f.type.startsWith('image/')){preview.append(el('p','','Vui lòng chọn ảnh.'));return;}url=URL.createObjectURL(f);const img=el('img');img.src=url;img.alt='Ảnh xem trước trên thiết bị';preview.append(img);}
input.onchange=cam.onchange=show;
const reset=el('button','','Bỏ ảnh');reset.onclick=()=>{if(url)URL.revokeObjectURL(url);url='';input.value=cam.value='';preview.replaceChildren();};box.append(reset);
if(config.contribution_url&&/^https:\/\//.test(config.contribution_url)){const link=el('a','contrib-link','Mở biểu mẫu tiếp nhận riêng tư');link.href=config.contribution_url;link.target='_blank';link.rel='noopener noreferrer';c.append(el('p','','Gửi ảnh qua biểu mẫu được quản trị viên cấu hình. Ảnh xem trước không được tự động chuyển sang biểu mẫu.'),link);}else c.append(el('p','','Chưa cấu hình kênh tiếp nhận ảnh. Vui lòng liên hệ quản trị viên. Không đăng ảnh atlas vào GitHub Issues công khai.'));
c.append(el('p','contrib-note','Chỉ đóng góp tài liệu mà bạn có quyền chia sẻ. Ảnh nguồn không xuất hiện trong dữ liệu công khai.'));
}

q.addEventListener('input',render);all.addEventListener('change',render);mode.addEventListener('change',render);setupColumnPicker();document.getElementById('clear').onclick=()=>{q.value='';render();q.focus();};document.getElementById('print').onclick=()=>window.print();render();

}catch(e){mainEl.textContent='Không tải được dữ liệu từ điển. Vui lòng tải lại trang hoặc liên hệ quản trị viên.';console.error(e);}
}
bootstrap();
