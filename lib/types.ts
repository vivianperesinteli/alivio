export interface Divida {
  credor: string;
  tipo: string;
  valor: number;
  meses_atraso: number;
}

export interface DiagnosticoData {
  nome?: string;
  renda_mensal: number;
  dividas: Divida[];
}

export interface ScriptGerado {
  dividaIndex: number;
  texto: string;
}
