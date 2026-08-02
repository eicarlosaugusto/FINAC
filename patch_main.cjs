const fs = require('fs');
let mainTsx = fs.readFileSync('src/main.tsx', 'utf8');

const reg = `
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(err => {
      console.log('SW registration failed: ', err);
    });
  });
}

createRoot(document.getElementById('root')!).render(
`;

mainTsx = mainTsx.replace("createRoot(document.getElementById('root')!).render(", reg);
fs.writeFileSync('src/main.tsx', mainTsx);
console.log('main.tsx patched');
