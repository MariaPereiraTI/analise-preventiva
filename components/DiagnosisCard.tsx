import React from 'react';
import { Activity, AlertTriangle, CheckCircle2, XCircle, ClipboardList, FileText, Scale } from 'lucide-react';
import { Diagnosis, HealthStatus } from '../types';
import { formatCurrency, formatPercent } from '../utils/taxBrain';

interface DiagnosisCardProps {
  diagnosis: Diagnosis | null;
  loading?: boolean;
}

const DiagnosisCard: React.FC<DiagnosisCardProps> = ({ diagnosis, loading }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 h-full flex flex-col items-center justify-center text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mb-4"></div>
        <p className="text-slate-500 font-medium">Processando análise tributária...</p>
      </div>
    );
  }

  if (!diagnosis) {
    return (
      <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-8 h-full flex flex-col items-center justify-center text-center">
        <div className="bg-white p-4 rounded-full shadow-sm mb-4">
          <Scale size={32} className="text-slate-300" />
        </div>
        <h3 className="text-lg font-semibold text-slate-700">Aguardando Documento</h3>
        <p className="text-slate-500 max-w-xs mt-2">
          Carregue a Nota Fiscal para gerar o relatório de conformidade.
        </p>
      </div>
    );
  }

  // Visual configuration based on status
  const config = {
    [HealthStatus.HEALTHY]: {
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
      icon: CheckCircle2,
      headerBg: 'bg-emerald-600',
    },
    [HealthStatus.DANGER]: {
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      icon: AlertTriangle,
      headerBg: 'bg-amber-500',
    },
    [HealthStatus.CRITICAL]: {
      color: 'text-rose-600',
      bgColor: 'bg-rose-50',
      borderColor: 'border-rose-200',
      icon: XCircle,
      headerBg: 'bg-rose-600',
    },
  }[diagnosis.status];

  const StatusIcon = config.icon;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden flex flex-col h-full animate-fade-in">
      {/* Header / Banner */}
      <div className={`${config.headerBg} p-6 text-white flex justify-between items-center`}>
        <div className="flex items-center gap-3">
          <FileText className="opacity-80" size={24} />
          <span className="font-semibold tracking-wide uppercase text-sm">Relatório de Auditoria</span>
        </div>
        <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold uppercase backdrop-blur-sm">
          {diagnosis.status === HealthStatus.HEALTHY ? 'Conforme' : 'Ação Necessária'}
        </div>
      </div>

      <div className="p-8 flex-grow flex flex-col">
        {/* Main Status */}
        <div className="flex items-start gap-4 mb-8">
          <div className={`${config.bgColor} p-3 rounded-full mt-1`}>
            <StatusIcon size={32} className={config.color} />
          </div>
          <div>
            <h2 className={`text-2xl font-bold ${config.color} mb-1`}>{diagnosis.title}</h2>
            <p className="text-slate-600 leading-relaxed">{diagnosis.message}</p>
          </div>
        </div>

        {/* Comparative Table */}
        <div className="bg-slate-50 rounded-lg p-6 mb-8 border border-slate-100">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Scale size={14} /> Auditoria de Alíquotas
          </h4>
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-sm text-slate-500 mb-1">Valor Identificado</p>
              <p className={`text-2xl font-bold ${diagnosis.status === HealthStatus.HEALTHY ? 'text-slate-700' : config.color}`}>
                {formatPercent(diagnosis.userRate)}
              </p>
            </div>
            <div className="border-l border-slate-200 pl-8">
              <p className="text-sm text-slate-500 mb-1">Base Legal (Correto)</p>
              <p className="text-2xl font-bold text-slate-700">
                {formatPercent(diagnosis.legalRate)}
              </p>
            </div>
          </div>
        </div>

        {/* Financial Impact Section */}
        {diagnosis.status !== HealthStatus.HEALTHY && (
          <div className={`mb-8 p-5 rounded-lg border ${config.borderColor} ${config.bgColor}`}>
            <p className={`text-sm font-semibold mb-1 ${config.color}`}>
              {diagnosis.status === HealthStatus.CRITICAL 
                ? 'IMPACTO FINANCEIRO (Desperdício)' 
                : 'RISCO CALCULADO (Base de Multa)'}
            </p>
            <p className={`text-3xl font-extrabold ${config.color}`}>
              {formatCurrency(diagnosis.financialImpact)}
            </p>
          </div>
        )}

        {/* Recommendation (The Prescription) */}
        <div className="mt-auto">
          <div className="flex items-start gap-3 bg-slate-900 text-slate-100 p-5 rounded-lg shadow-md">
            <ClipboardList className="shrink-0 mt-1 text-blue-400" size={20} />
            <div>
              <p className="text-xs font-bold text-blue-400 uppercase mb-1">Parecer Técnico</p>
              <p className="font-medium text-lg leading-snug">
                {diagnosis.recommendation}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiagnosisCard;