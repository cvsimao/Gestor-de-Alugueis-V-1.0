
export enum BoletoStatus {
  Pendente = 'Pendente',
  Enviado = 'Enviado',
}

export enum GuaranteeType {
  Fiador = 'Fiador',
  SeguroFianca = 'Seguro Fiança',
  Caucao = 'Caução',
}

export interface PaymentRecord {
  paid: boolean;
  paidDate?: string;
  notes?: string;
}

export interface Property {
  id: string;
  name: string;
  address: string;
  tenantName: string;
  rentValue: number;
  dueDay: number; // Dia do vencimento (1-31)
  contractStartDate: string;
  contractEndDate: string;
  boletoStatus: BoletoStatus;
  contractNotes?: string;
  iptuIncluded: boolean;
  iptuValue?: number;
  guaranteeType: GuaranteeType;
  // Registro de pagamentos: chave é "YYYY-MM", valor é o registro
  payments: Record<string, PaymentRecord>; 
}
