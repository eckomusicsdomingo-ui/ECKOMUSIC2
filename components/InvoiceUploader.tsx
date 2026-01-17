
import React, { useState, useRef } from 'react';
import { extractInvoiceData } from '../services/geminiService';
import { Invoice } from '../types';

interface QueuedFile {
  id: string;
  file: File;
  preview: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  errorMessage?: string;
}

interface InvoiceUploaderProps {
  onAddInvoice: (invoice: Invoice) => void;
}

const InvoiceUploader: React.FC<InvoiceUploaderProps> = ({ onAddInvoice }) => {
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Explicitly define selectedFiles as File[] to prevent 'unknown' or '{}' type inference errors
    const selectedFiles: File[] = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    // Limit to 10 files total in queue or newly added
    const availableSlots = 10 - queue.length;
    const filesToProcess = selectedFiles.slice(0, availableSlots);

    if (selectedFiles.length > availableSlots) {
      alert(`Solo puedes cargar un máximo de 10 facturas a la vez. Se han seleccionado las primeras ${availableSlots}.`);
    }

    filesToProcess.forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newQueuedFile: QueuedFile = {
          id: Math.random().toString(36).substr(2, 9),
          file: file,
          preview: reader.result as string,
          status: 'pending'
        };
        setQueue(prev => [...prev, newQueuedFile]);
      };
      // reader.readAsDataURL expects a Blob, which File extends. Explicitly providing File type fixes the error.
      reader.readAsDataURL(file);
    });

    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFromFileQueue = (id: string) => {
    if (isProcessing) return;
    setQueue(prev => prev.filter(f => f.id !== id));
  };

  const processBatch = async () => {
    if (queue.length === 0 || isProcessing) return;
    setIsProcessing(true);

    const pendingFiles = queue.filter(f => f.status === 'pending' || f.status === 'error');
    
    for (const queuedFile of pendingFiles) {
      // Update status to processing
      setQueue(prev => prev.map(f => f.id === queuedFile.id ? { ...f, status: 'processing' } : f));

      try {
        const data = await extractInvoiceData(queuedFile.preview);
        
        const newInvoice: Invoice = {
          id: Math.random().toString(36).substr(2, 9),
          invoice_number: data.invoice_number || 'S/N',
          date: data.date || new Date().toISOString().split('T')[0],
          customer: {
            name: data.customer?.name || 'Cliente Desconocido',
            id: data.customer?.id || 'N/A',
            address: data.customer?.address || '',
            city: data.customer?.city || 'Desconocido',
            phone: data.customer?.phone || '',
            email: data.customer?.email || '',
          },
          advisor: data.advisor || 'Sistema',
          payment_method: (data.payment_method as any) || 'Efectivo',
          items: data.items || [],
          subtotal: data.subtotal || 0,
          vat: data.vat || 0,
          total: data.total || 0,
          is_vat_exempt: data.is_vat_exempt || false
        };

        onAddInvoice(newInvoice);
        setQueue(prev => prev.map(f => f.id === queuedFile.id ? { ...f, status: 'done' } : f));
      } catch (err) {
        setQueue(prev => prev.map(f => f.id === queuedFile.id ? { ...f, status: 'error', errorMessage: 'Error al extraer datos' } : f));
      }
    }

    setIsProcessing(false);
  };

  const completedCount = queue.filter(f => f.status === 'done').length;
  const progress = queue.length > 0 ? (completedCount / queue.length) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Procesador por Lotes</h2>
          <p className="text-slate-500">Carga hasta 10 facturas para análisis simultáneo con IA</p>
        </div>

        {/* Dropzone */}
        <div 
          onClick={() => !isProcessing && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 transition-all cursor-pointer mb-8 ${
            isProcessing ? 'bg-slate-50 border-slate-200 cursor-not-allowed' : 'border-indigo-200 hover:border-indigo-400 bg-indigo-50/30'
          }`}
        >
          <div className="space-y-4 text-center">
            <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-indigo-600">
              <i className="fas fa-images text-2xl"></i>
            </div>
            <div>
              <p className="text-lg font-bold text-slate-800">Seleccionar Facturas</p>
              <p className="text-sm text-slate-500">Puedes seleccionar hasta {10 - queue.length} más</p>
            </div>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/*" 
            multiple
            disabled={isProcessing || queue.length >= 10}
          />
        </div>

        {/* Queue List */}
        {queue.length > 0 && (
          <div className="space-y-4 mb-8">
            <div className="flex justify-between items-center px-2">
              <h3 className="font-bold text-slate-700">Cola de Procesamiento ({queue.length}/10)</h3>
              {progress > 0 && (
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                  {Math.round(progress)}% Completado
                </span>
              )}
            </div>
            
            {/* Progress Bar */}
            {isProcessing && (
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-4">
                <div 
                  className="bg-indigo-600 h-full transition-all duration-500" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {queue.map((item) => (
                <div key={item.id} className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                  <div className="relative w-12 h-12 shrink-0">
                    <img src={item.preview} className="w-full h-full object-cover rounded-lg shadow-sm" alt="Thumbnail" />
                    {item.status === 'processing' && (
                      <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center rounded-lg">
                        <i className="fas fa-circle-notch fa-spin text-white text-xs"></i>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{item.file.name}</p>
                    <div className="flex items-center space-x-2">
                      {item.status === 'pending' && <span className="text-[10px] text-slate-400 font-bold uppercase">Pendiente</span>}
                      {item.status === 'processing' && <span className="text-[10px] text-indigo-500 font-bold uppercase italic">Analizando...</span>}
                      {item.status === 'done' && <span className="text-[10px] text-emerald-500 font-bold uppercase flex items-center"><i className="fas fa-check-circle mr-1"></i> Listo</span>}
                      {item.status === 'error' && <span className="text-[10px] text-rose-500 font-bold uppercase flex items-center"><i className="fas fa-exclamation-triangle mr-1"></i> Fallido</span>}
                    </div>
                  </div>
                  {!isProcessing && (
                    <button 
                      onClick={() => removeFromFileQueue(item.id)}
                      className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col space-y-4">
          <button
            disabled={queue.length === 0 || isProcessing || queue.every(f => f.status === 'done')}
            onClick={processBatch}
            className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center space-x-3 transition-all ${
              queue.length === 0 || isProcessing || queue.every(f => f.status === 'done')
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/30'
            }`}
          >
            {isProcessing ? (
              <>
                <i className="fas fa-circle-notch fa-spin"></i>
                <span>Procesando Lote...</span>
              </>
            ) : (
              <>
                <i className="fas fa-magic"></i>
                <span>Procesar {queue.filter(f => f.status === 'pending' || f.status === 'error').length} Facturas</span>
              </>
            )}
          </button>
          
          {queue.some(f => f.status === 'done') && !isProcessing && (
            <button
              onClick={() => setQueue([])}
              className="text-sm text-slate-500 hover:text-indigo-600 font-medium transition-colors"
            >
              Limpiar cola completada
            </button>
          )}
        </div>
      </div>

      <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
        <h4 className="font-bold text-amber-800 mb-2 flex items-center space-x-2">
          <i className="fas fa-info-circle"></i>
          <span>Modo Lotes</span>
        </h4>
        <ul className="text-sm text-amber-700 space-y-2 list-disc list-inside">
          <li>Puedes cargar hasta 10 facturas simultáneamente para agilizar el trabajo.</li>
          <li>La IA analizará cada documento uno por uno para garantizar precisión.</li>
          <li>Si una factura falla, puedes volver a intentarlo sin afectar a las demás.</li>
          <li>Los datos se guardarán automáticamente en tu historial local tras cada éxito.</li>
        </ul>
      </div>
    </div>
  );
};

export default InvoiceUploader;
