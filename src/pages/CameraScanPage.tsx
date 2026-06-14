import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  CameraOff,
  Scan,
  Users,
  RefreshCw,
  Wifi,
  WifiOff,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronDown,
  ListChecks,
  Timer,
} from 'lucide-react';
import { useCamera } from '../hooks/useCamera';
import { useAiHealth, useScanClassroom, useScanIndividual } from '../hooks/useAttendance';
import { useSeances } from '../hooks/useSeances';
import { ApiError } from '../api/client';
import type { AttendanceScanResponse, ClassroomScanResponse, StatutAbsence } from '../types';

type ScanMode = 'individual' | 'classroom';

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ statut }: { statut: StatutAbsence }) {
  if (statut === 'PRESENT') return <span className="badge-success">Présent</span>;
  if (statut === 'JUSTIFIE') return <span className="badge-warning">Justifié</span>;
  return <span className="badge-danger">Absent</span>;
}

// ─── Scan result card ─────────────────────────────────────────────────────────

function IndividualResultCard({
  result,
  capturedAt,
}: {
  result: AttendanceScanResponse;
  capturedAt: Date;
}) {
  const conf = ((result.recognition?.similarity ?? 0) * 100).toFixed(1);
  return (
    <div className={`rounded-xl border p-4 ${
      result.attendanceMarked
        ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800/50 dark:bg-emerald-900/10'
        : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800'
    }`}>
      <div className="flex items-start gap-3">
        <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          result.attendanceMarked
            ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
            : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
        }`}>
          {result.attendanceMarked ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
              {result.recognition?.student_name ?? 'Inconnu'}
            </p>
            <span className="shrink-0 text-xs text-slate-400">
              {capturedAt.toLocaleTimeString('fr-FR', { timeStyle: 'short' })}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{result.message}</p>
          <div className="mt-2 flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className={`h-full rounded-full ${
                    Number(conf) >= 80 ? 'bg-emerald-500'
                    : Number(conf) >= 60 ? 'bg-amber-500'
                    : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(100, Number(conf))}%` }}
                />
              </div>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{conf}%</span>
            </div>
            {result.attendanceMarked && <span className="badge-success">Marqué présent</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

function ClassroomResultCard({
  result,
  capturedAt,
}: {
  result: ClassroomScanResponse;
  capturedAt: Date;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-slate-900 dark:text-slate-100">
            {result.filiereNom} — {result.facesDetected} visage{result.facesDetected !== 1 ? 's' : ''}
          </p>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{result.message}</p>
        </div>
        <span className="shrink-0 text-xs text-slate-400">
          {capturedAt.toLocaleTimeString('fr-FR', { timeStyle: 'short' })}
        </span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-primary-50 px-2 py-1.5 dark:bg-primary-900/20">
          <p className="text-lg font-bold text-primary-600 dark:text-primary-400">{result.recognizedCount}</p>
          <p className="text-xs text-slate-500">Reconnus</p>
        </div>
        <div className="rounded-lg bg-emerald-50 px-2 py-1.5 dark:bg-emerald-900/20">
          <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{result.markedPresentCount}</p>
          <p className="text-xs text-slate-500">Marqués</p>
        </div>
        <div className="rounded-lg bg-amber-50 px-2 py-1.5 dark:bg-amber-900/20">
          <p className="text-lg font-bold text-amber-600 dark:text-amber-400">{result.alreadyPresentCount}</p>
          <p className="text-xs text-slate-500">Déjà présents</p>
        </div>
      </div>
      {result.results.length > 0 && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-3 flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
        >
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
          {expanded ? 'Masquer' : 'Afficher'} le détail
        </button>
      )}
      {expanded && (
        <div className="mt-2 space-y-1">
          {result.results.map((r, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900/50">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {r.prenom && r.nom ? `${r.prenom} ${r.nom}` : r.studentNameFromAi}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">{(r.similarity * 100).toFixed(0)}%</span>
                {r.statut ? <StatusBadge statut={r.statut} /> : (
                  <span className="badge-neutral">{r.recognized ? 'Reconnu' : 'Inconnu'}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Auto-scan timer display ──────────────────────────────────────────────────

function Countdown({ intervalMs, lastScanAt }: { intervalMs: number; lastScanAt: Date | null }) {
  const [remaining, setRemaining] = useState(intervalMs / 1000);

  useEffect(() => {
    setRemaining(intervalMs / 1000);
    const tick = setInterval(() => {
      setRemaining((r) => Math.max(0, r - 0.1));
    }, 100);
    return () => clearInterval(tick);
  }, [lastScanAt, intervalMs]);

  return (
    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
      <Timer className="h-3.5 w-3.5" />
      Prochain scan dans {remaining.toFixed(0)}s
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

const AUTO_INTERVALS = [
  { label: '3 secondes', ms: 3000 },
  { label: '5 secondes', ms: 5000 },
  { label: '10 secondes', ms: 10000 },
  { label: '15 secondes', ms: 15000 },
  { label: '30 secondes', ms: 30000 },
];

type ScanEntry =
  | { type: 'individual'; result: AttendanceScanResponse; at: Date }
  | { type: 'classroom'; result: ClassroomScanResponse; at: Date };

export function CameraScanPage() {
  const { videoRef, state, errorMsg, devices, deviceId, setDeviceId, startCamera, stopCamera, captureFrame } = useCamera();
  const aiQ = useAiHealth();
  const seancesQ = useSeances(0, 100);
  const scanIndMut = useScanIndividual();
  const scanClsMut = useScanClassroom();

  const [seanceId, setSeanceId] = useState<number | ''>('');
  const [mode, setMode] = useState<ScanMode>('individual');
  const [autoScan, setAutoScan] = useState(false);
  const [autoInterval, setAutoInterval] = useState(5000);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [history, setHistory] = useState<ScanEntry[]>([]);
  const [lastScanAt, setLastScanAt] = useState<Date | null>(null);

  const autoIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const seances = seancesQ.data?.content ?? [];
  const aiUp = aiQ.data?.status === 'UP';

  // Default seance to first active
  useEffect(() => {
    if (seances.length && !seanceId) {
      const active = seances.find((s) => s.active);
      setSeanceId((active ?? seances[0]).id);
    }
  }, [seances, seanceId]);

  // Auto-scan interval management
  useEffect(() => {
    if (autoIntervalRef.current) clearInterval(autoIntervalRef.current);
    if (autoScan && state === 'active') {
      autoIntervalRef.current = setInterval(() => {
        void performScan();
      }, autoInterval);
    }
    return () => {
      if (autoIntervalRef.current) clearInterval(autoIntervalRef.current);
    };
  }, [autoScan, state, seanceId, mode, autoInterval]);

  const performScan = useCallback(async () => {
    if (!seanceId || state !== 'active') return;
    const file = captureFrame();
    if (!file) return;

    setScanError(null);
    setScanning(true);
    const now = new Date();

    try {
      if (mode === 'individual') {
        const res = await scanIndMut.mutateAsync({ seanceId: Number(seanceId), file });
        setHistory((h) => [{ type: 'individual' as const, result: res, at: now }, ...h].slice(0, 20));
      } else {
        const res = await scanClsMut.mutateAsync({ seanceId: Number(seanceId), file });
        setHistory((h) => [{ type: 'classroom' as const, result: res, at: now }, ...h].slice(0, 20));
      }
      setLastScanAt(now);
    } catch (err) {
      setScanError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur de scan');
    } finally {
      setScanning(false);
    }
  }, [seanceId, state, mode, captureFrame]);

  function handleToggleCamera() {
    if (state === 'active') {
      setAutoScan(false);
      stopCamera();
    } else {
      void startCamera();
    }
  }

  function handleToggleAutoScan() {
    if (!autoScan) {
      setAutoScan(true);
    } else {
      setAutoScan(false);
      if (autoIntervalRef.current) clearInterval(autoIntervalRef.current);
    }
  }

  const cameraActive = state === 'active';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="page-title flex items-center gap-2">
            <Camera className="h-6 w-6 text-violet-500" />
            Scan caméra temps réel
          </h2>
          <p className="page-subtitle">
            Reconnaissance faciale via webcam — individuel ou classe entière
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/attendance" className="btn-secondary">
            <Scan className="h-4 w-4" />
            Mode fichier
          </Link>
          <Link to="/attendance/status" className="btn-secondary">
            <ListChecks className="h-4 w-4" />
            Statut classe
          </Link>
        </div>
      </div>

      {/* AI status */}
      {!aiQ.isLoading && !aiUp && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-800/50 dark:bg-amber-900/20 dark:text-amber-300">
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-medium">Service IA indisponible</p>
            <p className="text-xs mt-0.5 text-amber-700 dark:text-amber-400">
              Démarrez FastAPI :{' '}
              <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/40">
                uvicorn api:app --port 8000
              </code>
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* Left: camera + controls */}
        <div className="space-y-4">
          {/* Camera viewport */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 dark:border-slate-700">
            {/* Video element always rendered, hidden when not active */}
            <video
              ref={videoRef}
              className={`w-full ${cameraActive ? 'block' : 'hidden'}`}
              muted
              playsInline
              style={{ aspectRatio: '16/9', objectFit: 'cover' }}
            />

            {/* Placeholder when camera not active */}
            {!cameraActive && (
              <div className="flex aspect-video w-full flex-col items-center justify-center gap-4">
                {state === 'requesting' ? (
                  <>
                    <RefreshCw className="h-10 w-10 animate-spin text-slate-400" />
                    <p className="text-sm text-slate-400">Accès caméra en cours…</p>
                  </>
                ) : state === 'error' ? (
                  <>
                    <CameraOff className="h-12 w-12 text-red-400" />
                    <div className="px-6 text-center">
                      <p className="font-medium text-red-400">Caméra inaccessible</p>
                      <p className="mt-1 text-xs text-slate-500">{errorMsg}</p>
                    </div>
                  </>
                ) : (
                  <>
                    <CameraOff className="h-12 w-12 text-slate-600" />
                    <p className="text-sm text-slate-500">Caméra désactivée</p>
                  </>
                )}
              </div>
            )}

            {/* Live indicator */}
            {cameraActive && (
              <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
                LIVE
              </div>
            )}

            {/* Scanning overlay */}
            {scanning && cameraActive && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm">
                <div className="flex flex-col items-center gap-3">
                  <div className="h-10 w-10 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <p className="text-sm font-medium text-white">Analyse IA…</p>
                </div>
              </div>
            )}

            {/* Auto-scan indicator */}
            {autoScan && cameraActive && lastScanAt && (
              <div className="absolute bottom-3 left-3 rounded-full bg-black/50 px-3 py-1 backdrop-blur-sm">
                <Countdown intervalMs={autoInterval} lastScanAt={lastScanAt} />
              </div>
            )}

            {/* AI indicator */}
            <div className={`absolute right-3 top-3 flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium backdrop-blur-sm ${
              aiUp ? 'bg-emerald-500/80 text-white' : 'bg-red-500/80 text-white'
            }`}>
              {aiUp ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              IA
            </div>
          </div>

          {/* Camera controls */}
          <div className="card space-y-4">
            {/* Camera device selector */}
            {devices.length > 1 && (
              <div>
                <label className="label">Caméra</label>
                <select
                  className="input"
                  value={deviceId}
                  onChange={(e) => setDeviceId(e.target.value)}
                  disabled={cameraActive}
                >
                  {devices.map((d, i) => (
                    <option key={d.deviceId} value={d.deviceId}>
                      {d.label || `Caméra ${i + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Seance + mode */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label">Séance</label>
                <select
                  className="input"
                  value={seanceId}
                  onChange={(e) => setSeanceId(e.target.value ? Number(e.target.value) : '')}
                >
                  <option value="">Choisir…</option>
                  {seances.map((s) => (
                    <option key={s.id} value={s.id}>
                      #{s.id} — {s.moduleNom}{s.active ? ' ✓' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Mode</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['individual', 'classroom'] as ScanMode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMode(m)}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium transition-all ${
                        mode === m
                          ? 'border-primary-500 bg-primary-50 text-primary-700 dark:border-primary-500 dark:bg-primary-900/20 dark:text-primary-400'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400'
                      }`}
                    >
                      {m === 'classroom' ? <><Users className="h-3.5 w-3.5" />Classe</> : <><Scan className="h-3.5 w-3.5" />Individuel</>}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-2">
              {/* Camera on/off */}
              <button
                type="button"
                onClick={handleToggleCamera}
                disabled={state === 'requesting'}
                className={cameraActive ? 'btn-danger' : 'btn-primary'}
              >
                {state === 'requesting' ? (
                  <><RefreshCw className="h-4 w-4 animate-spin" />Connexion…</>
                ) : cameraActive ? (
                  <><CameraOff className="h-4 w-4" />Arrêter</>
                ) : (
                  <><Camera className="h-4 w-4" />Démarrer</>
                )}
              </button>

              {/* Manual scan */}
              <button
                type="button"
                onClick={() => void performScan()}
                disabled={!cameraActive || scanning || !seanceId || !aiUp}
                className="btn-secondary"
              >
                {scanning ? (
                  <><RefreshCw className="h-4 w-4 animate-spin" />Analyse…</>
                ) : (
                  <><Scan className="h-4 w-4" />Scanner</>
                )}
              </button>
            </div>

            {/* Auto-scan section */}
            <div className="border-t border-slate-200 pt-4 dark:border-slate-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Scan automatique
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Capture et analyse en continu
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleAutoScan}
                  disabled={!cameraActive || !seanceId || !aiUp}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                    autoScan ? 'bg-primary-600' : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                  aria-pressed={autoScan}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
                      autoScan ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {autoScan && (
                <div className="mt-3">
                  <label className="label">Intervalle</label>
                  <select
                    className="input"
                    value={autoInterval}
                    onChange={(e) => setAutoInterval(Number(e.target.value))}
                  >
                    {AUTO_INTERVALS.map((opt) => (
                      <option key={opt.ms} value={opt.ms}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Scan error */}
            {scanError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {scanError}
              </div>
            )}
          </div>
        </div>

        {/* Right: scan history */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">
              Résultats de la session
            </h3>
            <div className="flex items-center gap-2">
              {history.length > 0 && (
                <button
                  type="button"
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  onClick={() => setHistory([])}
                >
                  Vider
                </button>
              )}
              <span className="badge-neutral">{history.length}</span>
            </div>
          </div>

          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-16 text-center dark:border-slate-700">
              <Camera className="mb-3 h-8 w-8 text-slate-300 dark:text-slate-600" />
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Aucun scan effectué
              </p>
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                {cameraActive
                  ? 'Cliquez sur "Scanner" ou activez le mode automatique'
                  : 'Démarrez la caméra pour commencer'}
              </p>
            </div>
          ) : (
            <div className="space-y-2 overflow-y-auto" style={{ maxHeight: '70vh' }}>
              {history.map((entry, i) =>
                entry.type === 'individual' ? (
                  <IndividualResultCard key={i} result={entry.result} capturedAt={entry.at} />
                ) : (
                  <ClassroomResultCard key={i} result={entry.result} capturedAt={entry.at} />
                )
              )}
            </div>
          )}

          {/* Session summary */}
          {history.length > 0 && (
            <div className="card">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Résumé session
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900/50">
                  <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{history.length}</p>
                  <p className="text-xs text-slate-500">Scans effectués</p>
                </div>
                <div className="rounded-lg bg-emerald-50 px-3 py-2 dark:bg-emerald-900/20">
                  <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                    {history.filter((e) =>
                      e.type === 'individual' ? e.result.attendanceMarked
                      : e.result.markedPresentCount > 0
                    ).length}
                  </p>
                  <p className="text-xs text-slate-500">Avec présence marquée</p>
                </div>
              </div>
              <Link
                to={seanceId ? `/attendance/status?seance=${seanceId}` : '/attendance/status'}
                className="btn-secondary mt-3 w-full"
              >
                <ListChecks className="h-4 w-4" />
                Voir le statut complet
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
