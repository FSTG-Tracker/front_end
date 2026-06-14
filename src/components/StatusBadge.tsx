import type { StatutAbsence } from '../types';

const STYLES: Record<StatutAbsence, string> = {
  PRESENT: 'badge-success',
  ABSENT: 'badge-danger',
  JUSTIFIE: 'badge-warning',
};

const LABELS: Record<StatutAbsence, string> = {
  PRESENT: 'Présent',
  ABSENT: 'Absent',
  JUSTIFIE: 'Justifié',
};

export function StatusBadge({ statut }: { statut: StatutAbsence }) {
  return <span className={STYLES[statut]}>{LABELS[statut]}</span>;
}
