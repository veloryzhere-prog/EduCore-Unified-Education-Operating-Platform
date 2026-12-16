// Small original one-page PDF, ASCII text only, offsets measured in bytes.
export function samplePdf(title,sections){
 const ascii=s=>String(s).normalize('NFKD').replace(/[^\x20-\x7e]/g,' ');const esc=s=>ascii(s).replace(/[\\()]/g,'\\$&');const wrap=s=>{const lines=[];let line='';for(const word of ascii(s).split(/\s+/)){if(line.length+word.length>82){lines.push(line);line=word}else line+=(line?' ':'')+word}if(line)lines.push(line);return lines};
 const lines=[title,'EduCor - Original sample notes','',...sections.flatMap(([h,b])=>[h,...wrap(b),''])].slice(0,40);
 const stream='BT /F1 11 Tf 14 TL 48 780 Td '+lines.map((l,i)=>(i?'T* ':'')+'('+esc(l)+') Tj').join('\n')+' ET\n';
 const objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream'];
 let pdf='%PDF-1.4\n',offsets=[0];objs.forEach((o,i)=>{offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});const xref=pdf.length;pdf+='xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';return new TextEncoder().encode(pdf)
}