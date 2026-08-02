import React, { useEffect } from 'react';
import { extractTextFromPDF } from '../services/pdfExtractor';

interface Props {
  onProcessSharedFile: (extractedText: string) => void;
}

export const SharedFileProcessor: React.FC<Props> = ({ onProcessSharedFile }) => {
  useEffect(() => {
    const checkShared = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('shared') === 'true') {
        // Clear the URL to avoid reprocessing
        window.history.replaceState({}, document.title, '/');
        
        try {
          const request = indexedDB.open('FinanceAppShare', 1);
          request.onsuccess = async (e: any) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('sharedFiles')) return;
            const tx = db.transaction('sharedFiles', 'readonly');
            const store = tx.objectStore('sharedFiles');
            const getReq = store.get('latestShare');
            
            getReq.onsuccess = async () => {
              const data = getReq.result;
              if (data && data.file) {
                const text = await extractTextFromPDF(data.file as File);
                onProcessSharedFile(text);
                
                // Clear the store
                const txDel = db.transaction('sharedFiles', 'readwrite');
                txDel.objectStore('sharedFiles').delete('latestShare');
              }
            };
          };
        } catch (error) {
          console.error('Error reading shared file:', error);
        }
      }
    };
    
    checkShared();
  }, [onProcessSharedFile]);

  return null;
};
