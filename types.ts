export enum ServiceType {
  MAINTENANCE = 'Manutenção de Computadores',
  CONSULTING = 'Consultoria Empresarial',
  TRAINING = 'Treinamento',
}

export enum HealthStatus {
  HEALTHY = 'HEALTHY',
  CRITICAL = 'CRITICAL', // User pays too much
  DANGER = 'DANGER',   // User pays too little (Risk)
}

export interface Diagnosis {
  status: HealthStatus;
  title: string;
  message: string;
  financialImpact: number;
  legalRate: number;
  userRate: number;
  recommendation: string;
}

export interface TaxInput {
  service: ServiceType | '';
  value: number;
  userRate: number;
}