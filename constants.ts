import { ServiceType } from './types';

export const TAX_RULES: Record<ServiceType, number> = {
  [ServiceType.MAINTENANCE]: 3, // 3%
  [ServiceType.CONSULTING]: 5,  // 5%
  [ServiceType.TRAINING]: 2,    // 2%
};

export const SERVICE_OPTIONS = Object.values(ServiceType);