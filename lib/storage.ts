'use client';
import { DiagnosticoData } from './types';

const KEY = 'alivio_diagnostico';

export function salvarDiagnostico(data: DiagnosticoData): void {
  sessionStorage.setItem(KEY, JSON.stringify(data));
}

export function carregarDiagnostico(): DiagnosticoData | null {
  if (typeof window === 'undefined') return null;
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as DiagnosticoData; } catch { return null; }
}

export function limparDiagnostico(): void {
  sessionStorage.removeItem(KEY);
}
