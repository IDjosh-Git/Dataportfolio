// Source content is data, never executable HTML, macros, formulas or external links.
export const MIME = Object.freeze({pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',csv:'text/csv',txt:'text/plain',md:'text/markdown'});
export const SUPPORTED = Object.freeze(Object.fromEntries(Object.entries(MIME).map(([ext,mime])=>[mime,ext])));
const MAX_TEXT=2_000_000;
export function chunkText(text,size=18000){
 if(text.length>MAX_TEXT)throw Error('Extracted text exceeds 2 million characters. Split the document into smaller files.');
 const chunks=[];let start=0;
 while(start<text.length){let end=Math.min(start+size,text.length);if(end<text.length){const boundary=text.lastIndexOf('\n',end);if(boundary>start+size/2)end=boundary+1;}chunks.push({text:text.slice(start,end),location:`Characters ${start+1}–${end}`});start=end;}
 return chunks;
}
async function checkOfficeZip(bytes){
 // Bound expanded archive size before document libraries decompress it.
 const {default:yauzl}=await import('yauzl');
 await new Promise((resolve,reject)=>yauzl.fromBuffer(bytes,{lazyEntries:true},(error,zip)=>{
  if(error)return reject(Error('Invalid Office archive. Re-save as DOCX or XLSX.'));
  let total=0,count=0;zip.on('error',reject);zip.on('end',resolve);
  zip.on('entry',entry=>{total+=entry.uncompressedSize;count++;if(total>40_000_000||count>5000||entry.generalPurposeBitFlag&1){zip.close();reject(Error('Encrypted or oversized Office archive. Remove protection or split the document.'));}else zip.readEntry();});zip.readEntry();
 }));
}
export async function extractDocument(bytes,mime,offset=null){
 if(mime.startsWith('image/'))return [{data:bytes.toString('base64'),mime,location:'Image (visual interpretation; verify OCR)'}];
 if(mime==='application/pdf'){
  const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
  let pdf;const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,useSystemFonts:true,disableFontFace:true});
  try{pdf=await task.promise;}
  catch(error){await task.destroy().catch(()=>{});throw Error(error.name==='PasswordException'?'Password-protected PDF. Remove the password before analysis.':'Invalid or damaged PDF. Re-export the document.');}
  try{
   if(pdf.numPages>400)throw Error('PDF exceeds 400 pages. Split it into smaller documents.');
   const {PDFDocument}=await import('pdf-lib');const original=await PDFDocument.load(bytes);const chunks=new Array(Math.ceil(pdf.numPages/8));
   for(let page=1;page<=pdf.numPages;page+=8){
    const index=Math.floor((page-1)/8);if(offset!==null&&index!==offset)continue;
    const end=Math.min(page+7,pdf.numPages);let text='';
    for(let p=page;p<=end;p++){const sheet=await pdf.getPage(p);const content=await sheet.getTextContent();text+=`\nPage ${p}: `+content.items.map(x=>x.str||'').join(' ');sheet.cleanup();}
    // Always retain the PDF visual layer, including scans, charts and mixed pages.
    const part=await PDFDocument.create();for(const p of await part.copyPages(original,Array.from({length:end-page+1},(_,i)=>page+i-1)))part.addPage(p);
    const data=Buffer.from(await part.save());if(data.length>15_000_000)throw Error(`PDF pages ${page}–${end} exceed 15 MB. Compress or split those pages.`);
    if(text.length>200000)throw Error(`PDF pages ${page}–${end} contain too much text. Split these pages into a separate document.`);
    chunks[index]={text,data:data.toString('base64'),mime,location:`Original PDF pages ${page}–${end}`,visual:true};
   }
   return chunks;
  }finally{await task.destroy();}
 }
 let text='';
 if(mime===MIME.docx){await checkOfficeZip(bytes);const mammoth=await import('mammoth');text=(await mammoth.extractRawText({buffer:bytes})).value;}
 else if(mime===MIME.xlsx){
  await checkOfficeZip(bytes);const {default:ExcelJS}=await import('exceljs');const book=new ExcelJS.Workbook();await book.xlsx.load(bytes);
  const lines=[];let length=0;
  for(const sheet of book.worksheets){lines.push(`Sheet: ${sheet.name}`);sheet.eachRow((row,n)=>{const values=[];row.eachCell({includeEmpty:false},(cell,col)=>{values.push(`${col}: ${cell.text}`);});const line=`Row ${n}: ${values.join(' | ')}`;length+=line.length;if(length>MAX_TEXT)throw Error('Workbook text exceeds 2 million characters. Export selected sheets as CSV.');lines.push(line);});}
  text=lines.join('\n');
 }else if([MIME.txt,MIME.csv,MIME.md].includes(mime)){
  try{text=bytes[0]===255&&bytes[1]===254?new TextDecoder('utf-16le',{fatal:true}).decode(bytes):new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{throw Error('Text encoding is unsupported. Save the file as UTF-8 CSV or TXT.');}
  if(text.includes('\0'))throw Error('Binary content found in a text file. Save as UTF-8 text.');
 }else throw Error('Unsupported format. Use PDF, DOCX, XLSX, CSV, TXT, Markdown or a supported image. Legacy DOC/XLS must be converted.');
 if(!text.trim())throw Error('No readable text was found. Export the document as PDF for visual analysis.');
 return chunkText(text).map(chunk=>({...chunk,warnings:[MIME.docx,MIME.xlsx].includes(mime)?['Office extraction covers text and cells. Embedded charts, images and layout are not interpreted; export to PDF to include them. Excel formulas use saved cached values and are not recalculated.']:[]}));
}
