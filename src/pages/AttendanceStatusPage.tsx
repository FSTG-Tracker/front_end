import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Download,
  Scan,
  Users,
  CheckCircle2,
  XCircle,
  FileText,
  Search,
  RefreshCw,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { useSeances } from '../hooks/useSeances';
import { useSeanceStatus } from '../hooks/useAttendance';
import type { StatutAbsence } from '../types';

export function AttendanceStatusPage() {
  const [searchParams] = useSearchParams();
  const [seanceId, setSeanceId] = useState<number | ''>('');
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState<StatutAbsence | ''>('');

  const seancesQuery = useSeances(0, 100);
  const statusQuery = useSeanceStatus(typeof seanceId === 'number' ? seanceId : undefined);

  const seances = seancesQuery.data?.content ?? [];
  const status = statusQuery.data ?? null;

  useEffect(() => {
    const fromUrl = searchParams.get('seance');
    if (seances.length > 0) {
      const parsed = fromUrl ? Number(fromUrl) : undefined;
      if (parsed && seances.some((s) => s.id === parsed)) {
        setSeanceId(parsed);
      } else if (!seanceId && seances.length > 0) {
        const active = seances.find((s) => s.active);
        setSeanceId((active ?? seances[0]).id);
      }
    }
  }, [searchParams, seances, seanceId]);

  const filtered = (status?.students ?? []).filter((s) => {
    const matchSearch =
      !search ||
      `${s.prenom} ${s.nom}`.toLowerCase().includes(search.toLowerCase()) ||
      s.cne.toLowerCase().includes(search.toLowerCase());
    const matchStatut = !filterStatut || s.statut === filterStatut;
    return matchSearch && matchStatut;
  });

  function handleDownloadCsv() {
    if (!status) return;
    const rows = [
      ['Étudiant', 'CNE', 'Statut', 'Scan IA', 'Confiance', 'Module', 'Filière'],
      ...filtered.map((s) => [
        `${s.prenom} ${s.nom}`,
        s.cne,
        s.statut,
        s.scannedByAi ? 'Oui' : 'Non',
        s.lastConfidenceScore != null ? `${(s.lastConfidenceScore * 100).toFixed(1)}%` : '',
        status.moduleNom,
        status.filiereNom,
      ]),
    ];
    const csv = rows.map((r) => r.map((f) => `"${String(f).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `statut_presence_seance_${seanceId}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const selectedSeance = seances.find((s) => s.id === seanceId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="page-title">Statut de présence</h2>
          <p className="page-subtitle">
            {selectedSeance
              ? `${selectedSeance.moduleNom} — ${new Date(selectedSeance.dateDebut).toLocaleDateString('fr-FR')}`
              : 'Sélectionnez une séance'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn-icon"
            title="Rafraîchir"
            onClick={() => statusQuery.refetch()}
            disabled={statusQuery.isFetching}
          >
            <RefreshCw className={`h-4 w-4 ${statusQuery.isFetching ? 'animate-spin' : ''}`} />
          </button>
          {status?.students?.length ? (
            <button type="button" className="btn-secondary" onClick={handleDownloadCsv}>
              <Download className="h-4 w-4" />
              Exporter CSV
            </button>
          ) : null}
          <Link to="/attendance" className="btn-primary">
            <Scan className="h-4 w-4" />
            Nouveau scan IA
          </Link>
        </div>
      </div>

      {/* Seance selector */}
      <div className="card max-w-lg">
        <label className="label">Séance</label>
        <select
          className="input"
          value={seanceId}
          onChange={(e) => setSeanceId(e.target.value ? Number(e.target.value) : '')}
        >
          <option value="">Choisir une séance…</option>
          {seances.map((s) => (
            <option key={s.id} value={s.id}>
              #{s.id} — {s.moduleNom} {s.active ? '(active)' : ''}
            </option>
          ))}
        </select>
      </div>

      {/* Error */}
      {statusQuery.error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400">
          <XCircle className="h-4 w-4 shrink-0" />
          {statusQuery.error instanceof Error ? statusQuery.error.message : 'Erreur de chargement'}
        </div>
      )}

      {/* Loading */}
      {statusQuery.isFetching && !status && (
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <RefreshCw className="h-4 w-4 animate-spin" />
          Chargement du statut…
        </div>
      )}

      {/* Results */}
      {status && (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Total', value: status.totalStudents, icon: <Users className="h-4 w-4" />, className: 'text-slate-900 dark:text-slate-100', filter: '' as StatutAbsence | '' },
              { label: 'Présents', value: status.presentCount, icon: <CheckCircle2 className="h-4 w-4" />, className: 'text-emerald-600 dark:text-emerald-400', filter: 'PRESENT' as StatutAbsence | '' },
              { label: 'Absents', value: status.absentCount, icon: <XCircle className="h-4 w-4" />, className: 'text-red-600 dark:text-red-400', filter: 'ABSENT' as StatutAbsence | '' },
              { label: 'Justifiés', value: status.justifieCount, icon: <FileText className="h-4 w-4" />, className: 'text-amber-600 dark:text-amber-400', filter: 'JUSTIFIE' as StatutAbsence | '' },
            ].map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setFilterStatut(filterStatut === s.filter ? '' : s.filter)}
                className={`card text-center transition-all hover:shadow-md ${
                  filterStatut === s.filter && s.filter !== ''
                    ? 'ring-2 ring-primary-500'
                    : ''
                }`}
              >
                <div className={`mx-auto mb-1 w-fit ${s.className}`}>{s.icon}</div>
                <p className={`text-2xl font-bold ${s.className}`}>{s.value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
              </button>
            ))}
          </div>

          {/* Progress bar */}
          <div className="card">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {status.moduleNom}
                <span className="ml-2 text-slate-400">·</span>
                <span className="ml-2 text-slate-500 dark:text-slate-400">{status.filiereNom}</span>
              </span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {status.totalStudents > 0
                  ? Math.round((status.presentCount / status.totalStudents) * 100)
                  : 0}% présence
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{
                  width: `${status.totalStudents > 0 ? (status.presentCount / status.totalStudents) * 100 : 0}%`,
                }}
              />
            </div>
          </div>

          {/* Search + filter */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                className="input pl-9"
                placeholder="Rechercher étudiant, CNE…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <p className="flex items-center text-sm text-slate-500 dark:text-slate-400">
              {filtered.length} étudiant{filtered.length !== 1 ? 's' : ''}
              {filterStatut ? ` · filtre: ${filterStatut.toLowerCase()}` : ''}
            </p>
          </div>

          {/* Table */}
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Étudiant</th>
                  <th>CNE</th>
                  <th>Statut</th>
                  <th>Scan IA</th>
                  <th>Confiance IA</th>
                  <th>Heure scan</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      Aucun étudiant trouvé
                    </td>
                  </tr>
                ) : (
                  filtered.map((s) => (
                    <tr key={s.etudiantId}>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                            {s.prenom[0]}{s.nom[0]}
                          </div>
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {s.prenom} {s.nom}
                          </span>
                        </div>
                      </td>
                      <td className="font-mono text-xs">{s.cne}</td>
                      <td><StatusBadge statut={s.statut} /></td>
                      <td>
                        {s.scannedByAi ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <span className="text-slate-300 dark:text-slate-600">—</span>
                        )}
                      </td>
                      <td>
                        {s.lastConfidenceScore != null ? (
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                              <div
                                className={`h-full rounded-full ${
                                  s.lastConfidenceScore >= 0.8 ? 'bg-emerald-500'
                                  : s.lastConfidenceScore >= 0.6 ? 'bg-amber-500'
                                  : 'bg-red-500'
                                }`}
                                style={{ width: `${s.lastConfidenceScore * 100}%` }}
                              />
                            </div>
                            <span className="text-xs font-medium">
                              {(s.lastConfidenceScore * 100).toFixed(0)}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-300 dark:text-slate-600">—</span>
                        )}
                      </td>
                      <td className="text-xs text-slate-500">
                        {s.lastScanAt
                          ? new Date(s.lastScanAt).toLocaleTimeString('fr-FR', { timeStyle: 'short' })
                          : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
