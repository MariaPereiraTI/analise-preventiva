import React, { useRef, useState } from 'react';
import { ScanLine, ArrowRight, Upload, Loader2, FileCheck, RotateCcw, FileText } from 'lucide-react';
import { ServiceType, TaxInput } from '../types';
import { SERVICE_OPTIONS } from '../constants';
import { scanInvoice } from '../utils/ocr';

interface InputPanelProps {
  values: TaxInput;
  onChange: (field: keyof TaxInput, value: string | number) => void;
  onAnalyze: () => void;
}

const InputPanel: React.FC<InputPanelProps> = ({ values, onChange, onAnalyze }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isFormValid = values.service !== '' && values.value > 0 && values.userRate >= 0;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    try {
      const result = await scanInvoice(file);
      onChange('service', result.service);
      onChange('value', result.value);
      onChange('userRate', result.userRate);
      setHasScanned(true);
    } catch (error) {
      console.error("Failed to scan", error);
    } finally {
      setIsScanning(false);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleReset = () => {
    setHasScanned(false);
    onChange('service', '');
    onChange('value', 0);
    onChange('userRate', 0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 h-full flex flex-col relative overflow-hidden transition-all duration-500">
      
      {/* State 1: Scanning Loading Overlay */}
      {isScanning && (
        <div className="absolute inset-0 bg-white/95 z-30 flex flex-col items-center justify-center backdrop-blur-md">
          <div className="relative">
            <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-20"></div>
            <Loader2 className="h-16 w-16 text-blue-600 animate-spin relative z-10" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mt-6">Processando Documento...</h3>
          <p className="text-slate-500 mt-2">Extração e estruturação de dados fiscais</p>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-3 mb-6 text-slate-800 border-b border-slate-100 pb-4">
        <div className={`p-2 rounded-lg transition-colors ${hasScanned ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
          {hasScanned ? <FileCheck size={24} /> : <ScanLine size={24} />}
        </div>
        <div>
          <h2 className="text-lg font-bold">
            {hasScanned ? 'Dados Extraídos' : 'Leitura de Documento'}
          </h2>
          <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">
            {hasScanned ? 'Validação Preliminar' : 'Input Inteligente'}
          </p>
        </div>
        
        {hasScanned && (
          <button 
            onClick={handleReset}
            className="ml-auto text-slate-400 hover:text-slate-600 transition-colors p-2 hover:bg-slate-50 rounded-full"
            title="Ler outro documento"
          >
            <RotateCcw size={18} />
          </button>
        )}
      </div>

      <div className="flex-grow flex flex-col">
        
        {/* State 2: Upload Zone (Visible ONLY if NOT scanned) */}
        {!hasScanned && (
          <div className="flex-grow flex flex-col justify-center animate-fade-in">
            <div 
              onClick={triggerFileUpload}
              className="border-2 border-dashed border-slate-300 rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50/50 transition-all group h-64 sm:h-80"
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*,application/pdf" 
                onChange={handleFileUpload}
              />
              <div className="bg-blue-50 p-6 rounded-full mb-6 group-hover:scale-110 transition-transform duration-300">
                <Upload className="text-blue-600" size={40} />
              </div>
              <h3 className="text-xl font-semibold text-slate-700 mb-2">Carregar Nota Fiscal</h3>
              <p className="text-slate-500 max-w-xs mx-auto mb-6">
                Arraste seu arquivo ou clique para selecionar. Aceitamos imagens (JPG, PNG) e PDF.
              </p>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                <FileText size={12} className="mr-1" /> Qualquer formato suportado
              </span>
            </div>
          </div>
        )}

        {/* State 3: Form Data (Visible ONLY AFTER scan) */}
        {hasScanned && (
          <div className="space-y-6 animate-slide-up">
            {/* Service Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Serviço Identificado
              </label>
              <div className="relative">
                 <select
                  value={values.service}
                  onChange={(e) => onChange('service', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-slate-700 appearance-none font-medium"
                >
                  <option value="" disabled>Aguardando leitura...</option>
                  {SERVICE_OPTIONS.map((service) => (
                    <option key={service} value={service}>
                      {service}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-500">
                  <FileCheck size={18} />
                </div>
              </div>
            </div>

            {/* Value and Rate Row */}
            <div className="grid grid-cols-2 gap-4">
              {/* Value Input */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Valor (R$)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-xs">R$</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={values.value || ''}
                    onChange={(e) => onChange('value', parseFloat(e.target.value))}
                    className="w-full pl-8 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-slate-900 font-bold"
                  />
                </div>
              </div>

              {/* Rate Input */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Alíquota (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={values.userRate || ''}
                    onChange={(e) => onChange('userRate', parseFloat(e.target.value))}
                    className="w-full pl-3 pr-8 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-slate-900 font-bold"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-xs">%</span>
                </div>
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3">
              <div className="p-1 bg-blue-100 rounded text-blue-600 mt-0.5">
                <ScanLine size={16} />
              </div>
              <p className="text-sm text-blue-800 leading-relaxed">
                Dados extraídos automaticamente via IA. Valide as informações antes de gerar o relatório.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Action Button */}
      {hasScanned && (
        <div className="pt-6 mt-6 border-t border-slate-100 animate-slide-up">
          <button
            onClick={onAnalyze}
            disabled={!isFormValid}
            className={`w-full flex items-center justify-center gap-2 py-4 rounded-lg font-bold text-white transition-all transform active:scale-95 ${
              isFormValid 
                ? 'bg-slate-900 hover:bg-slate-800 shadow-lg shadow-slate-900/20' 
                : 'bg-slate-300 cursor-not-allowed'
            }`}
          >
            <span>Gerar Análise de Conformidade</span>
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
};

export default InputPanel;