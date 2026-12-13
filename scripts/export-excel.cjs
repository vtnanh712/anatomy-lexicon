const fs=require('node:fs'), ExcelJS=require('exceljs');
const data=JSON.parse(fs.readFileSync('docs/data/atlas.json','utf8'));
const version=JSON.parse(fs.readFileSync('docs/version.json','utf8'));
const wb=new ExcelJS.Workbook(); wb.creator='ANATOMY LEXICON';
const url='https://github.com/vtnanh712/anatomy-lexicon/blob/main/docs/data/atlas.json';
const cols=['English','Kanji / Kana','Hiragana','Romaji','Korean (Hangul)','Korean Romanization','Chinese (Hanzi)','Pinyin','Hán Việt','Hindi (Latin)'];
function sheet(name,headers,rows,widths){
 const s=wb.addWorksheet(name,{views:[{state:'frozen',ySplit:1}]});
 s.addRow(headers);s.addRows(rows);
 s.columns.forEach((c,i)=>c.width=widths?.[i]||22);
 s.getRow(1).height=30;s.getRow(1).eachCell(c=>{c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF073B4C'}};c.font={bold:true,color:{argb:'FFFFFFFF'}};c.alignment={vertical:'middle',wrapText:true}});
 s.autoFilter={from:{row:1,column:1},to:{row:1,column:headers.length}};
 s.eachRow((r,i)=>{if(i>1){r.height=20;r.eachCell(c=>{c.alignment={vertical:'middle',wrapText:false};if(i%2===0)c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF2F7F7'}}})}});
 return s;
}
const terms=[],special=[],links=[],plates=[],keys=new Map(),phrases=[],roots=[];
const arr=x=>Array.isArray(x)?x.join('; '):'';
for(const p of data){for(const g of p.groups||[]){for(const [i,r] of (g.rows||[]).entries()){const k=g.id+'-'+i,c=g.classification?.[i]||{};keys.set(k,{label:r[0],group:g.id});const meta=[k,p.id,g.title||'',p.source?.plate||'',p.source?.pdfPage||'',arr(c.systems),arr(c.regions),p.source?.translationStatus||g.koStatus||'unverified'];if(r.length===10)terms.push([...r,...meta]);else special.push([k,p.id,g.title||'',JSON.stringify(r)]);}}}
for(const p of data){if(p.source)plates.push([p.id,p.source.plate||'',p.source.pdfPage||'',p.title||'',p.source.coverage||'unknown',p.source.translationStatus||'unverified',(p.groups||[]).reduce((n,g)=>n+(g.rows||[]).filter(r=>r.length===10).length,0),(p.linkedRows||[]).length]);for(const l of p.linkedRows||[]){const k=keys.get(l.key);links.push([p.id,p.source?.plate||'',p.source?.pdfPage||'',l.key,k?.label||'',arr(l.classification?.systems),arr(l.classification?.regions),k?'OK':'MISSING']);}for(const r of p.phrases||[])phrases.push(r);if(p.rootGlossary)for(const [k,v] of Object.entries(p.rootGlossary))roots.push([k,typeof v==='string'?v:JSON.stringify(v)]);}
const summary=sheet('Tổng quan',['Chỉ số','Giá trị'],[['Revision',version.revision||''],['Thuật ngữ 10 cột',{formula:"COUNTA('Từ điển'!K2:K1048576)",result:terms.length}],['Liên kết',{formula:"COUNTA('Liên kết'!D2:D1048576)",result:links.length}],['Trang nguồn có bản ghi',new Set(plates.map(r=>r[2]).filter(Boolean)).size],['Mẫu câu',phrases.length],['Tổng số trang PDF',787],['Nguồn',url],['Phạm vi','Bản sao dữ liệu hiện có; chưa thẩm định toàn bộ.'],['Quy tắc','Không sửa Excel như nguồn gốc; cập nhật JSON, sau đó xuất lại.']],[38,105]);
sheet('Từ điển',[...cols,'Row ID','Topic ID','Nhóm','Plate','Trang PDF','Hệ cơ quan','Phân vùng','Trạng thái bản dịch'],terms,[38,28,30,32,28,32,28,28,28,38,35,24,34,12,12,28,24,26]);
sheet('Liên kết',['Topic ID','Plate','Trang PDF','Row ID','English','Hệ cơ quan','Phân vùng','Kiểm tra'],links,[24,12,12,35,38,30,30,15]);
sheet('Trang nguồn',['Topic ID','Plate','Trang PDF','Tiêu đề','Coverage','Translation','Số dòng','Số liên kết'],plates,[25,12,12,55,18,22,15,15]);
sheet('Từ vựng nền',[...cols,'Row ID','Topic ID','Nhóm','Plate','Trang PDF','Hệ cơ quan','Phân vùng','Trạng thái bản dịch'],terms.filter(r=>r[11]==='vocab'),[36,28,30,32,28,32,28,28,28,38,35,24,34,12,12,28,24,26]);
sheet('Gốc Kanji',['Gốc','Dữ liệu'],roots,[20,90]);
sheet('Mẫu câu',['Chủ đề','English','Japanese','Hiragana','Romaji','Tiếng Việt','Hindi (Latin)'],phrases,[28,70,60,60,60,70,70]);
sheet('Chuyên đề',['Row ID','Topic ID','Nhóm','Dữ liệu gốc'],special,[35,24,34,90]);
const audit=[];for(const f of fs.readdirSync('audit').filter(f=>f.endsWith('.json')).sort()){const x=JSON.parse(fs.readFileSync('audit/'+f,'utf8'));audit.push([f,x.date||'',typeof x.checked==='number'?x.checked:x.textAudit?.checked?.length||'',x.newLinks??x.delta?.length??'',x.updatedPlates??'',x.dangling??'', 'https://github.com/vtnanh712/anatomy-lexicon/blob/main/audit/'+f]);}
sheet('Nhật ký',['File','Ngày','Trang đối chiếu','Liên kết bổ sung','Plate cập nhật','Liên kết lỗi','Nguồn'],audit,[46,16,20,22,22,18,90]);
if(links.some(r=>r[7]==='MISSING'))throw Error('Dangling link detected');
wb.xlsx.writeFile('docs/data/ANATOMY_LEXICON.xlsx').then(()=>console.log('Exported',terms.length,links.length,plates.length,phrases.length)).catch(e=>{console.error(e);process.exit(1)});
