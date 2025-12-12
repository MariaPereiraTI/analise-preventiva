import { Diagnosis, HealthStatus, ServiceType } from '../types';
import { TAX_RULES } from '../constants';

export const diagnoseTaxHealth = (
  service: ServiceType,
  docValue: number,
  userRate: number
): Diagnosis => {
  const legalRate = TAX_RULES[service];
  
  // Calculate actual amounts
  const userTaxAmount = docValue * (userRate / 100);
  const legalTaxAmount = docValue * (legalRate / 100);
  const difference = Math.abs(userTaxAmount - legalTaxAmount);

  // Scenario A: User Rate > Legal Rate (Overpaying)
  if (userRate > legalRate) {
    return {
      status: HealthStatus.CRITICAL,
      title: 'Inconsistência: Pagamento Indevido',
      message: 'A alíquota aplicada é superior à exigida pela legislação vigente, gerando custo desnecessário.',
      financialImpact: difference,
      legalRate,
      userRate,
      recommendation: `Revisar parâmetro fiscal. Aplicar a alíquota correta de ${legalRate}% para estancar perdas financeiras.`,
    };
  }

  // Scenario B: User Rate < Legal Rate (Risk)
  if (userRate < legalRate) {
    return {
      status: HealthStatus.DANGER,
      title: 'Risco de Passivo Tributário',
      message: 'A alíquota identificada está abaixo do mínimo legal, expondo a empresa a multas e autuações.',
      financialImpact: difference, // This is the amount owed/risk base
      legalRate,
      userRate,
      recommendation: `Regularização imediata necessária. Ajustar para ${legalRate}% conforme tabela de serviços.`,
    };
  }

  // Scenario C: Correct
  return {
    status: HealthStatus.HEALTHY,
    title: 'Conformidade Fiscal Verificada',
    message: 'Documento auditado e em total acordo com as normas tributárias aplicáveis.',
    financialImpact: 0,
    legalRate,
    userRate,
    recommendation: 'Validação concluída com sucesso. Documento apto para processamento.',
  };
};

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const formatPercent = (value: number) => {
  return `${value.toFixed(2)}%`;
};