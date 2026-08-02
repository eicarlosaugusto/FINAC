const fs = require('fs');
let txt = fs.readFileSync('src/services/pdfExtractor.ts', 'utf8');
txt = txt.replace('//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs', '//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs');
fs.writeFileSync('src/services/pdfExtractor.ts', txt);
