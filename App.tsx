import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import InputPanel from './components/InputPanel';
import DiagnosisCard from './components/DiagnosisCard';
import { Diagnosis, ServiceType, TaxInput } from './types';
import { diagnoseTaxHealth } from './utils/taxBrain';

const App: React.FC = () => {
  const [inputValues, setInputValues] = useState<TaxInput>({
    service: '',
    value: 0,
    userRate: 0,
  });

  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: keyof TaxInput, value: string | number) => {
    setInputValues((prev) => ({ ...prev, [field]: value }));
    // Reset diagnosis when changing inputs to encourage re-analysis
    if (diagnosis) setDiagnosis(null);
  };

  const handleAnalyze = () => {
    setLoading(true);
    // Simulate processing delay for "Brain" effect
    setTimeout(() => {
      if (inputValues.service) {
        const result = diagnoseTaxHealth(
          inputValues.service as ServiceType,
          inputValues.value,
          inputValues.userRate
        );
        setDiagnosis(result);
      }
      setLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-slate-900 p-2 rounded-lg text-white">
              <ShieldCheck size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">SenseDoc</span>
          </div>
          <nav>
            <ul className="flex space-x-6 text-sm font-medium text-slate-500">
              <li className="text-slate-900 cursor-pointer">Análise</li>
              <li className="hover:text-slate-900 cursor-pointer transition-colors">Histórico</li>
              <li className="hover:text-slate-900 cursor-pointer transition-colors">Configurações</li>
            </ul>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
            Inteligência Fiscal Preditiva
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Identifique anomalias tributárias com precisão. O SenseDoc valida a conformidade legal e blinda sua operação contra riscos e ineficiências financeiras.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Input */}
          <div className="lg:col-span-5 xl:col-span-4 h-full">
            <InputPanel 
              values={inputValues} 
              onChange={handleInputChange} 
              onAnalyze={handleAnalyze} 
            />
          </div>

          {/* Right Column: Diagnosis */}
          <div className="lg:col-span-7 xl:col-span-8 h-full min-h-[500px]">
            <DiagnosisCard diagnosis={diagnosis} loading={loading} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          &copy; {new Date().getFullYear()} SenseDoc Analytics. Sistema de Auditoria v1.0
        </div>
      </footer>
    </div>
  );
};

export default App;