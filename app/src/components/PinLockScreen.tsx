import React, { useState } from 'react';
import { Lock, ShieldCheck, AlertCircle } from 'lucide-react';

interface PinLockScreenProps {
  correctPin: string;
  onUnlock: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({ correctPin, onUnlock }) => {
  const [enteredPin, setEnteredPin] = useState('');
  const [errorMsg, setErrorMsg] = useState(false);

  const handleKeyPress = (num: string) => {
    if (enteredPin.length < 4) {
      const newPin = enteredPin + num;
      setEnteredPin(newPin);
      if (newPin.length === 4) {
        if (newPin === correctPin) {
          onUnlock();
        } else {
          setErrorMsg(true);
          setTimeout(() => {
            setEnteredPin('');
            setErrorMsg(false);
          }, 800);
        }
      }
    }
  };

  const handleDelete = () => {
    setEnteredPin((prev) => prev.slice(0, -1));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950 p-4">
      <div className="max-w-xs w-full bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-2xl text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto border border-indigo-500/30">
          <Lock className="w-7 h-7" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-white">Segurança Ativada</h2>
          <p className="text-xs text-slate-400">Digite seu PIN de 4 dígitos para acessar</p>
        </div>

        {/* PIN Indicators */}
        <div className="flex justify-center gap-3">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`w-4 h-4 rounded-full border transition-all ${
                enteredPin.length > idx
                  ? 'bg-indigo-500 border-indigo-400 scale-110'
                  : 'bg-slate-950 border-slate-800'
              } ${errorMsg ? 'bg-rose-500 border-rose-400 animate-shake' : ''}`}
            />
          ))}
        </div>

        {errorMsg && (
          <p className="text-xs font-semibold text-rose-400">PIN incorreto. Tente novamente.</p>
        )}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'DEL'].map((btn, i) => {
            if (btn === '') return <div key={i} />;
            if (btn === 'DEL') {
              return (
                <button
                  key={i}
                  onClick={handleDelete}
                  className="py-3 bg-slate-950 hover:bg-slate-800 text-slate-400 text-xs font-bold rounded-2xl transition-all"
                >
                  DEL
                </button>
              );
            }
            return (
              <button
                key={i}
                onClick={() => handleKeyPress(btn)}
                className="py-3 bg-slate-950 hover:bg-slate-800 text-white font-bold text-base rounded-2xl border border-slate-800/80 transition-all active:scale-95"
              >
                {btn}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
