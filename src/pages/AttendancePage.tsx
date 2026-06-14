import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Upload,
  X,
  Scan,
  Users,
  CheckCircle2,
  XCircle,
  Wifi,
  WifiOff,
  ChevronDown,
  Camera,
  CameraOff,
  ExternalLink,
} from 'lucide-react';
import { useSeances } from '../hooks/useSeances';
import { useAiHealth, useScanClassroom, useScanIndividual } from '../hooks/useAttendance';
import { useCamera } from '../hooks/useCamera';
import { ApiError } from '../api/client';
import type { AttendanceScanResponse, ClassroomScanResponse, StatutAbsence } from '../types';

type ScanMode = 'individual' | 'classroom' | 'camera';

function StatusBadge({ statut }: { statut: StatutAbsence }) {
  if (statut === 'PRESENT') return <span className="badge-success">Présent</span>;
  if (statut === 'JUSTIFIE') return <span className="badge-warning">Justifié</span>;
  return <span className="badge-danger">Absent</span>;
}

// ─── Drop zone ────────────────────────────────────────────────────────────────

function DropZone({
  file,
  preview,
  onFile,
  onClear,
}: {
  file: File | null;
  preview: string | null;
  onFile: (f: File) => void;
  onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped && dropped.type.startsWith('image/')) {
        onFile(dropped);
      }
    },
    [onFile]
  );

  if (preview && file) {
    return (
      <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
        <img
          src={preview}
          alt="Aperçu"
          className="max-h-72 w-full object-contain bg-slate-50 dark:bg-slate-900"
        />
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/60 to-transparent px-4 py-3">
          <span className="text-sm text-white font-medium truncate">{file.name}</span>
          <button
            type="button"
            onClick={onClear}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm hover:bg-white/30"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-12 text-center transition-all ${
        dragging
          ? 'border-primary-400 bg-primary-50 dark:border-primary-500 dark:bg-primary-900/20'
          : 'border-slate-300 hover:border-primary-400 hover:bg-slate-50 dark:border-slate-600 dark:hover:border-primary-500 dark:hover:bg-slate-800'
      }`}
    >
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-full ${
          dragging
            ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400'
            : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
        }`}
      >
        <Upload className="h-6 w-6" />
      </div>
      <div>
        <p className="font-medium text-slate-700 dark:text-slate-300">
          Glissez une image ici
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          ou <span className="text-primary-600 dark:text-primary-400">cliquez pour parcourir</span>
        </p>
        <p className="mt-1 text-xs text-slate-400">JPG, PNG, WEBP — max 10 Mo</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
        }}
      />
    </div>
  );
}

// ─── Result individual ────────────────────────────────────────────────────────

function IndividualResult({ result }: { result: AttendanceScanResponse }) {
  const recognized = result.recognition?.recognized;
  const confidence = ((result.recognition?.similarity ?? 0) * 100).toFixed(1);

  return (
    <div className="card space-y-4">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            result.attendanceMarked
              ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
              : recognized
                ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
                : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
          }`}
        >
          {result.attendanceMarked ? (
            <CheckCircle2 className="h-5 w-5" />
          ) : (
            <XCircle className="h-5 w-5" />
          )}
        </div>
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
            Résultat du scan individuel
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">{result.message}</p>
        </div>
      </div>

      <div className="grid gap-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-900/50 sm:grid-cols-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Étudiant identifié
          </p>
          <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
            {result.recognition?.student_name ?? '—'}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Score de confiance
          </p>
          <div className="mt-1 flex items-center gap-2">
            <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className={`h-full rounded-full ${
                  Number(confidence) >= 80
                    ? 'bg-emerald-500'
                    : Number(confidence) >= 60
                      ? 'bg-amber-500'
                      : 'bg-red-500'
                }`}
                style={{ width: `${Math.min(100, Number(confidence))}%` }}
              />
            </div>
            <span className="shrink-0 text-sm font-bold text-slate-700 dark:text-slate-300">
              {confidence}%
            </span>
          </div>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Reconnu
          </p>
          <p className="mt-1 font-semibold">
            {recognized ? (
              <span className="text-emerald-600 dark:text-emerald-400">Oui</span>
            ) : (
              <span className="text-red-600 dark:text-red-400">Non</span>
            )}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Présence marquée
          </p>
          <div className="mt-1">
            {result.attendanceMarked ? (
              <span className="badge-success">Oui</span>
            ) : (
              <span className="badge-neutral">Non</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Result classroom ─────────────────────────────────────────────────────────

function ClassroomResult({ result }: { result: ClassroomScanResponse }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="card space-y-5">
      <div>
        <h3 className="font-semibold text-slate-900 dark:text-slate-100">
          Résultat scan classe — {result.filiereNom}
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{result.message}</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Visages détectés', value: result.facesDetected, color: 'text-slate-900 dark:text-slate-100' },
          { label: 'Reconnus', value: result.recognizedCount, color: 'text-primary-600 dark:text-primary-400' },
          { label: 'Marqués présents', value: result.markedPresentCount, color: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Déjà présents', value: result.alreadyPresentCount, color: 'text-amber-600 dark:text-amber-400' },
        ].map((s) => (
          <div
            key={s.label}
            className="flex flex-col items-center rounded-xl border border-slate-100 bg-slate-50 p-3 text-center dark:border-slate-700 dark:bg-slate-900/50"
          >
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Detailed table */}
      {result.results.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
            />
            {expanded ? 'Masquer' : 'Afficher'} le détail par étudiant
          </button>

          {expanded && (
            <div className="table-wrapper mt-3">
              <table className="table">
                <thead>
                  <tr>
                    <th>Étudiant</th>
                    <th>Score</th>
                    <th>Reconnu</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {result.results.map((r, i) => (
                    <tr key={i}>
                      <td className="font-medium text-slate-900 dark:text-slate-100">
                        {r.prenom && r.nom ? `${r.prenom} ${r.nom}` : r.studentNameFromAi}
                        {r.prenom && r.nom && (
                          <p className="text-xs text-slate-500">{r.studentNameFromAi}</p>
                        )}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 rounded-full bg-slate-200 dark:bg-slate-700">
                            <div
                              className={`h-full rounded-full ${
                                r.similarity >= 0.8
                                  ? 'bg-emerald-500'
                                  : r.similarity >= 0.6
                                    ? 'bg-amber-500'
                                    : 'bg-red-500'
                              }`}
                              style={{ width: `${Math.min(100, r.similarity * 100)}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium">
                            {(r.similarity * 100).toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td>
                        {r.recognized ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-400" />
                        )}
                      </td>
                      <td>
                        {r.statut ? (
                          <StatusBadge statut={r.statut} />
                        ) : (
                          <span className="text-xs text-slate-500">{r.message}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Camera capture (inline mode) ─────────────────────────────────────────────

function CameraCapture({
  scanMode,
  onCapture,
  loading,
}: {
  scanMode: 'individual' | 'classroom';
  onCapture: (f: File) => void;
  loading: boolean;
}) {
  const { videoRef, state, errorMsg, startCamera, stopCamera, captureFrame } = useCamera();

  useEffect(() => () => stopCamera(), [stopCamera]);

  const active = state === 'active';

  function handleCapture() {
    const f = captureFrame();
    if (f) onCapture(f);
  }

  return (
    <div className="space-y-3">
      {/* Video */}
      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900 dark:border-slate-700">
        <video
          ref={videoRef}
          className={`w-full ${active ? 'block' : 'hidden'}`}
          muted
          playsInline
          style={{ aspectRatio: '16/9', objectFit: 'cover' }}
        />
        {!active && (
          <div className="flex aspect-video w-full flex-col items-center justify-center gap-3">
            {state === 'requesting' ? (
              <>
                <span className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
                <p className="text-sm text-slate-400">Connexion à la caméra…</p>
              </>
            ) : state === 'error' ? (
              <>
                <CameraOff className="h-10 w-10 text-red-400" />
                <p className="text-xs text-red-400 px-6 text-center">{errorMsg}</p>
              </>
            ) : (
              <>
                <CameraOff className="h-10 w-10 text-slate-600" />
                <p className="text-sm text-slate-500">Caméra non démarrée</p>
              </>
            )}
          </div>
        )}
        {active && (
          <div className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-black/50 px-2 py-0.5 text-xs text-white backdrop-blur-sm">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
            LIVE
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={active ? stopCamera : () => void startCamera()}
          disabled={state === 'requesting'}
          className={active ? 'btn-danger' : 'btn-secondary'}
        >
          {state === 'requesting' ? (
            <><span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />Connexion…</>
          ) : active ? (
            <><CameraOff className="h-4 w-4" />Arrêter</>
          ) : (
            <><Camera className="h-4 w-4" />Démarrer</>
          )}
        </button>
        <button
          type="button"
          onClick={handleCapture}
          disabled={!active || loading}
          className="btn-primary"
        >
          {loading ? (
            <><span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />Analyse…</>
          ) : scanMode === 'classroom' ? (
            <><Users className="h-4 w-4" />Capturer classe</>
          ) : (
            <><Scan className="h-4 w-4" />Capturer étudiant</>
          )}
        </button>
      </div>

      <p className="text-center text-xs text-slate-400 dark:text-slate-500">
        Pour le scan continu en temps réel, utilisez la{' '}
        <Link to="/attendance/camera" className="text-primary-600 dark:text-primary-400 hover:underline inline-flex items-center gap-0.5">
          page caméra dédiée <ExternalLink className="h-3 w-3" />
        </Link>
      </p>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function AttendancePage() {
  const [seanceId, setSeanceId] = useState<number | ''>('');
  const [mode, setMode] = useState<ScanMode>('classroom');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [individualResult, setIndividualResult] = useState<AttendanceScanResponse | null>(null);
  const [classroomResult, setClassroomResult] = useState<ClassroomScanResponse | null>(null);

  const seancesQ = useSeances(0, 100);
  const aiQ = useAiHealth();
  const scanIndMut = useScanIndividual();
  const scanClsMut = useScanClassroom();

  const seances = seancesQ.data?.content ?? [];
  const aiUp = aiQ.data?.status === 'UP';
  const loading = scanIndMut.isPending || scanClsMut.isPending;

  useEffect(() => {
    if (seances.length && !seanceId) {
      const active = seances.find((s) => s.active);
      setSeanceId((active ?? seances[0]).id);
    }
  }, [seances, seanceId]);

  function handleFile(f: File) {
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError(null);
    setIndividualResult(null);
    setClassroomResult(null);
  }

  function clearFile() {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setIndividualResult(null);
    setClassroomResult(null);
  }

  async function handleScan(overrideFile?: File) {
    const target = overrideFile ?? file;
    if (!target || !seanceId) {
      setError('Sélectionnez une séance et une image.');
      return;
    }
    setError(null);
    setIndividualResult(null);
    setClassroomResult(null);
    try {
      if (mode === 'individual' || mode === 'camera') {
        const res = await scanIndMut.mutateAsync({ seanceId: Number(seanceId), file: target });
        setIndividualResult(res);
      } else {
        const res = await scanClsMut.mutateAsync({ seanceId: Number(seanceId), file: target });
        setClassroomResult(res);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur lors du scan');
    }
  }

  async function handleCameraCapture(f: File) {
    if (!seanceId) {
      setError('Sélectionnez d\'abord une séance.');
      return;
    }
    await handleScan(f);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="page-title">Scan présence IA</h2>
          <p className="page-subtitle">Reconnaissance faciale via FastAPI InsightFace</p>
        </div>
        <div
          className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
            aiQ.isLoading
              ? 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800'
              : aiUp
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-900/20 dark:text-emerald-400'
                : 'border-red-200 bg-red-50 text-red-700 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400'
          }`}
        >
          {aiQ.isLoading ? (
            <span className="h-2 w-2 animate-pulse rounded-full bg-slate-400" />
          ) : aiUp ? (
            <Wifi className="h-3.5 w-3.5" />
          ) : (
            <WifiOff className="h-3.5 w-3.5" />
          )}
          {aiQ.isLoading ? 'Vérification…' : aiUp ? 'IA opérationnelle' : 'IA hors ligne'}
        </div>
      </div>

      {/* AI warning */}
      {!aiQ.isLoading && !aiUp && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-800/50 dark:bg-amber-900/20 dark:text-amber-300">
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-medium">Service IA indisponible</p>
            <p className="mt-0.5 text-amber-700 dark:text-amber-400">
              Démarrez FastAPI :{' '}
              <code className="rounded bg-amber-100 px-1 text-xs dark:bg-amber-900/40">
                uvicorn api:app --port 8000
              </code>
            </p>
          </div>
        </div>
      )}

      {/* Config card */}
      <div className="card space-y-5">
        {/* Mode selector */}
        <div>
          <label className="label">Mode de scan</label>
          <div className="grid grid-cols-3 gap-2">
            {(['classroom', 'individual', 'camera'] as ScanMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => { setMode(m); setIndividualResult(null); setClassroomResult(null); }}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-medium transition-all ${
                  mode === m
                    ? 'border-primary-500 bg-primary-50 text-primary-700 dark:border-primary-500 dark:bg-primary-900/20 dark:text-primary-400'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400 dark:hover:border-slate-600'
                }`}
              >
                {m === 'classroom' ? (
                  <><Users className="h-4 w-4" />Classe</>
                ) : m === 'individual' ? (
                  <><Scan className="h-4 w-4" />Individuel</>
                ) : (
                  <><Camera className="h-4 w-4" />Caméra</>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Séance selector */}
        <div>
          <label className="label">Séance</label>
          <select
            className="input"
            value={seanceId}
            onChange={(e) => setSeanceId(e.target.value ? Number(e.target.value) : '')}
          >
            <option value="">Choisir une séance…</option>
            {seances.map((s) => (
              <option key={s.id} value={s.id}>
                #{s.id} — {s.moduleNom}
                {s.filiereNom ? ` (${s.filiereNom})` : ''}
                {s.active ? ' ✓' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Input: drop zone or camera */}
        {mode === 'camera' ? (
          <CameraCapture
            scanMode="individual"
            onCapture={(f) => void handleCameraCapture(f)}
            loading={loading}
          />
        ) : (
          <>
            <div>
              <label className="label">Image</label>
              <DropZone file={file} preview={preview} onFile={handleFile} onClear={clearFile} />
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="button"
              className="btn-primary w-full"
              disabled={loading || !file || !seanceId}
              onClick={() => void handleScan()}
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Analyse en cours…
                </>
              ) : mode === 'classroom' ? (
                <>
                  <Users className="h-4 w-4" />
                  Scanner la classe
                </>
              ) : (
                <>
                  <Scan className="h-4 w-4" />
                  Scanner un étudiant
                </>
              )}
            </button>
          </>
        )}

        {/* Camera mode error */}
        {mode === 'camera' && error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
      </div>

      {/* Results */}
      {individualResult && <IndividualResult result={individualResult} />}
      {classroomResult && <ClassroomResult result={classroomResult} />}
    </div>
  );
}
