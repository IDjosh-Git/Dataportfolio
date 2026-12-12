import fs from 'node:fs';
import {PDFDocument,StandardFonts} from 'pdf-lib';
const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
for(const lines of [
 ['QA Portfolio Validation','Synthetic project: Sales Evidence Review','A dashboard compares monthly sales by region.','Source data: a synthetic CSV created for validation.','Tool documented by the source: Power BI.','No real client data or verified business impact.'],
 ['Methods and limitations','The report reviews category totals and monthly trends.','The objective is to identify patterns for discussion.','These are synthetic observations, not business results.','No client testimonial, project date or financial claim.']
]){const page=pdf.addPage([600,800]);lines.forEach((line,i)=>page.drawText(line,{font,size:i===0?22:13,x:48,y:730-i*42}));}
fs.writeFileSync('../qa-evidence.pdf',await pdf.save());
