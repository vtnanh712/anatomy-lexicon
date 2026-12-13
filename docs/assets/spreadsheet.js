'use strict';
const $=id=>document.getElementById(id), cols=['English','Kanji / Kana','Hiragana','Romaji','Korean (Hangul)','Korean Romanization','Chinese (Hanzi)','Pinyin','Hán Việt','Hindi (Latin)'];
const names={skeletal:'Hệ xương',muscular:'Hệ cơ',circulatory:'Hệ tuần hoàn',nervous:'Hệ thần kinh',digestive:'Hệ tiêu hóa',respiratory:'Hệ hô hấp',urinary:'Hệ tiết niệu',reproductive:'Hệ sinh dục',sensory:'Giác quan',head:'Đầu',neck:'Cổ',thorax:'Ngực',abdomen:'Bụng',back:'Lưng',upper:'Chi trên',lower:'Chi dưới',pelvis:'Chậu',perineum:'Đáy chậu'};
const arr=x=>Array.isArray(x)?x:[], show=x=>arr(x).map(k=>names[k]||k).join('; '), str=x=>x==null?'':typeof x==='object'?JSON.stringify(x):String(x);
let sheets={},active='Từ điển',page=0,sort=0,dir=1,revision='',last='',systems=[],regions=[];
const termHeaders=[...cols,'Row ID','Topic ID','Nhóm','Plate','Trang PDF','Hệ cơ quan','Phân vùng','Trạng thái'];
function build(data,v){
 const terms=[],special=[],links=[],plates=[],phrases=[],roots=[],map=new Map();
 for(const p of data)for(const g of arr(p.groups))for(const [i,r] of arr(g.rows).entries()){
 const id=g.id+'-'+i,c=g.classification?.[i]||{};map.set(id,r[0]);const obj={cells:[...r,id,p.id,g.title||'',p.source?.plate||'',p.source?.pdfPage||'',show(c.systems),show(c.regions),p.source?.translationStatus||g.koStatus||'unverified'],systems:arr(c.systems),regions:arr(c.regions)};
 if(r.length===10)terms.push(obj);else special.push({cells:[id,p.id,g.title||'',JSON.stringify(r)]});
 }
 for(const p of data){
 if(p.source)plates.push({cells:[p.id,p.source.plate||'',p.source.pdfPage||'',p.title||'',p.source.coverage||'unknown',p.source.translationStatus||'unverified',arr(p.groups).reduce((n,g)=>n+arr(g.rows).filter(r=>r.length===10).length,0),arr(p.linkedRows).length]});
 for(const l of arr(p.linkedRows)){const c=l.classification||{};links.push({cells:[p.id,p.source?.plate||'',p.source?.pdfPage||'',l.key,map.get(l.key)||'',show(c.systems),show(c.regions),map.has(l.key)?'OK':'MISSING'],systems:arr(c.systems),regions:arr(c.regions)});}
 for(const r of arr(p.phrases))phrases.push({cells:r});
 for(const [k,val] of Object.entries(p.rootGlossary||{}))roots.push({cells:[k,val?.hv||'',val?.meaning||str(val)]});
 }
 const sheet=(headers,rows,filter=false)=>({headers,rows,filter});
 sheets={
 'Tổng quan':sheet(['Chỉ số','Giá trị'],[['Phiên bản',v.revision||''],['Thuật ngữ 10 cột',terms.length],['Liên kết',links.length],['Trang nguồn có bản ghi',new Set(plates.map(r=>r.cells[2]).filter(Boolean)).size],['Mẫu câu',phrases.length],['Liên kết lỗi',links.filter(r=>r.cells[7]==='MISSING').length],['Tổng số trang PDF',787],['Trạng thái','Chưa xác nhận đầy đủ mọi nhãn'],['Nguồn','docs/data/atlas.json']].map(cells=>({cells}))),
 'Từ điển':sheet(termHeaders,terms.slice().sort((a,b)=>str(a.cells[0]).localeCompare(str(b.cells[0]),'en',{sensitivity:'base',numeric:true})),true),
 'Liên kết':sheet(['Topic ID','Plate','Trang PDF','Row ID','English','Hệ cơ quan','Phân vùng','Kiểm tra'],links,true),
 'Trang nguồn':sheet(['Topic ID','Plate','Trang PDF','Tiêu đề','Coverage','Translation','Số dòng','Số liên kết'],plates),
 'Từ vựng nền':sheet(termHeaders,terms.filter(r=>r.cells[11]==='vocab'),true),
 'Gốc Kanji':sheet(['Gốc','Hán Việt','Nghĩa'],roots),
 'Mẫu câu':sheet(['Chủ đề','English','Japanese','Hiragana','Romaji','Tiếng Việt','Hindi (Latin)'],phrases),
 'Chuyên đề':sheet(['Row ID','Topic ID','Nhóm','Dữ liệu gốc'],special),
 'Nhật ký':sheet(['Thuộc tính','Giá trị'],Object.entries(v.import_progress||{}).map(([k,x])=>({cells:[k,str(x)]})))
 };
 systems=[...new Set(terms.concat(links).flatMap(r=>r.systems))].sort();regions=[...new Set(terms.concat(links).flatMap(r=>r.regions))].sort();revision=v.revision||'không rõ';last=new Date().toLocaleString('vi-VN');
}
function opts(id,items,label){const s=$(id),val=s.value;s.replaceChildren(new Option(label,''),...items.map(k=>new Option(names[k]||k,k)));if(items.includes(val))s.value=val;}
function tabs(){ $('tabs').replaceChildren(...Object.keys(sheets).map(k=>{const b=document.createElement('button');b.textContent=k;b.setAttribute('aria-selected',String(active===k));b.onclick=()=>{active=k;page=0;sort=k==='Từ điển'?0:-1;dir=1;$('query').value='';$('system').value='';$('region').value='';tabs();render()};return b;}));}
function filtered(){const s=sheets[active];if(!s)return[];const q=$('query').value.trim().toLocaleLowerCase(),sys=$('system').value,reg=$('region').value;let rows=s.rows.filter(r=>(!q||r.cells.some(c=>str(c).toLocaleLowerCase().includes(q)))&&(!s.filter||((!sys||arr(r.systems).includes(sys))&&(!reg||arr(r.regions).includes(reg)))));if(sort>=0)rows=rows.slice().sort((a,b)=>dir*str(a.cells[sort]).localeCompare(str(b.cells[sort]),active==='Từ điển'&&sort===0?'en':'vi',{numeric:true,sensitivity:'base'}));return rows;}
function render(){const s=sheets[active];if(!s)return;$('table').classList.toggle('dictionary-sheet',active==='Từ điển');$('system').disabled=!s.filter;$('region').disabled=!s.filter;const rows=filtered(),n=Number($('limit').value),pages=Math.max(1,Math.ceil(rows.length/n));page=Math.max(0,Math.min(page,pages-1));const h=document.createElement('tr');const th=document.createElement('th');th.textContent='#';h.append(th);s.headers.forEach((c,i)=>{const th=document.createElement('th');th.textContent=c+(sort===i?(dir===1?' ↑':' ↓'):'');th.tabIndex=0;const click=()=>{dir=sort===i?-dir:1;sort=i;page=0;render()};th.onclick=click;th.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();click()}};h.append(th)});$('table').tHead.replaceChildren(h);
 const frag=document.createDocumentFragment();rows.slice(page*n,(page+1)*n).forEach((r,i)=>{const tr=document.createElement('tr');const no=document.createElement('td');no.textContent=page*n+i+1;tr.append(no);s.headers.forEach((_,j)=>{const td=document.createElement('td');td.textContent=str(r.cells[j]);td.tabIndex=0;tr.append(td)});frag.append(tr)});$('table').tBodies[0].replaceChildren(frag);$('status').classList.remove('error');$('status').textContent=rows.length.toLocaleString('vi-VN')+' / '+s.rows.length.toLocaleString('vi-VN')+' dòng · '+revision+' · Đã đọc: '+last;$('page').textContent=(page+1)+' / '+pages;$('prev').disabled=page===0;$('next').disabled=page>=pages-1;}
async function load(){try{const stamp=Date.now(),r=await fetch('./data/atlas.json?t='+stamp,{cache:'no-store'});if(!r.ok)throw Error('Atlas JSON: '+r.status);const d=await r.json();if(!Array.isArray(d))throw Error('Dữ liệu không đúng cấu trúc');const v=await fetch('./version.json?t='+stamp,{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({}));build(d,v);opts('system',systems,'Tất cả hệ cơ quan');opts('region',regions,'Tất cả phân vùng');tabs();render()}catch(e){$('status').classList.add('error');$('status').textContent='Không tải được dữ liệu mới: '+e.message;}}
for(const id of ['query','system','region','limit'])$(id).addEventListener(id==='query'?'input':'change',()=>{page=0;render()});$('prev').onclick=()=>{page--;render()};$('next').onclick=()=>{page++;render()};$('refresh').onclick=load;
$('csv').onclick=()=>{const s=sheets[active];if(!s)return;const esc=v=>'"'+str(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';const csv='\uFEFF'+[s.headers,...filtered().map(r=>r.cells)].map(r=>r.map(esc).join(',')).join('\r\n');const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='ANATOMY_LEXICON-'+active+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
let excelLibrary;
function getExcelLibrary(){
 if(window.ExcelJS)return Promise.resolve(window.ExcelJS);
 if(!excelLibrary)excelLibrary=new Promise((resolve,reject)=>{
 const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';script.onload=()=>window.ExcelJS?resolve(window.ExcelJS):reject(Error('Không tải được thư viện Excel'));script.onerror=()=>reject(Error('Không tải được thư viện Excel'));document.head.append(script);
 }).catch(e=>{excelLibrary=null;throw e});
 return excelLibrary;
}
$('xlsx').onclick=async()=>{
 const b=$('xlsx');b.disabled=true;b.textContent='Đang xuất…';
 try{
  const ExcelJS=await getExcelLibrary(),wb=new ExcelJS.Workbook();
  for(const [name,s] of Object.entries(sheets)){
   const ws=wb.addWorksheet(name,{views:[{state:'frozen',ySplit:1}]});
   ws.addRow(s.headers);ws.addRows(s.rows.map(r=>r.cells.map(v=>v==null?'':typeof v==='object'?str(v):v)));
   ws.columns.forEach((c,i)=>c.width=Math.min(38,Math.max(16,s.headers[i].length+4)));
   ws.getRow(1).height=26;ws.getRow(1).eachCell(c=>{c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF174F39'}};c.alignment={vertical:'middle',wrapText:true}});
   ws.autoFilter={from:{row:1,column:1},to:{row:1,column:s.headers.length}};
  }
  const bytes=await wb.xlsx.writeBuffer(),u=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a');a.href=u;a.download='ANATOMY_LEXICON.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
 }catch(e){$('status').classList.add('error');$('status').textContent='Lỗi xuất Excel: '+e.message+'. Có thể dùng nút xuất CSV.';}
 finally{b.disabled=false;b.textContent='Tải Excel (.xlsx)';}
};
load();setInterval(()=>{if(!document.hidden)load()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
