import { DiagnosticoData } from './types';

export const DEMO_DATA: DiagnosticoData = {
  nome: 'Dona Marlene',
  renda_mensal: 1800,
  dividas: [
    { credor: 'Nubank', tipo: 'cartão de crédito', valor: 8000, meses_atraso: 4 },
    { credor: 'Banco Inter', tipo: 'empréstimo pessoal', valor: 3000, meses_atraso: 4 },
  ],
};
