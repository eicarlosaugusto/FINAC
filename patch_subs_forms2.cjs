const fs = require('fs');

let code = fs.readFileSync('src/components/SubscriptionsAndBillsView.tsx', 'utf8');

const linkedCardMarkup = (valBinding, setterBinding, allowNone = true) => `
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Vincular a Cartão de Crédito (Opcional)</label>
                <select
                  value={${valBinding}}
                  onChange={(e) => ${setterBinding}(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                >
                  <option value="">Nenhum (Pago via Pix/Boleto/Conta)</option>
                  {cards.map(c => <option key={c.id} value={c.id}>{c.name} ({c.bank})</option>)}
                </select>
              </div>`;

const editSubLinkedCardMarkup = (valBinding) => `
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Vincular a Cartão de Crédito (Opcional)</label>
                <select
                  value={${valBinding}}
                  onChange={(e) => setEditingSub({ ...editingSub, linkedCardId: e.target.value || undefined })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                >
                  <option value="">Nenhum (Pago via Pix/Boleto/Conta)</option>
                  {cards.map(c => <option key={c.id} value={c.id}>{c.name} ({c.bank})</option>)}
                </select>
              </div>`;              

// Add Sub form
code = code.replace(
  '</select>\n              </div>\n              <div className="flex gap-2 pt-2">\n                <button\n                  type="button"\n                  onClick={() => setShowAddSubModal(false)}',
  `</select>\n              </div>${linkedCardMarkup('subLinkedCardId', 'setSubLinkedCardId')}\n              <div className="flex gap-2 pt-2">\n                <button\n                  type="button"\n                  onClick={() => setShowAddSubModal(false)}`
);

// Edit Sub form
code = code.replace(
  '</select>\n              </div>\n              <div className="flex gap-2 pt-2">\n                <button\n                  type="button"\n                  onClick={() => setEditingSub(null)}',
  `</select>\n              </div>${editSubLinkedCardMarkup('editingSub.linkedCardId || ""')}\n              <div className="flex gap-2 pt-2">\n                <button\n                  type="button"\n                  onClick={() => setEditingSub(null)}`
);

fs.writeFileSync('src/components/SubscriptionsAndBillsView.tsx', code);
console.log('Patched subs forms');
