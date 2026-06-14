import { useCallback, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ImagePlus,
  RefreshCw,
  Trash2,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { useEtudiants } from '../hooks/useUniversity';
import {
  useDeleteRegisteredStudent,
  useEnrollStudent,
  useFaceStatus,
  useFaceStudents,
  useRebuildEmbeddings,
} from '../hooks/useFaceRegistration';
import type { Etudiant, FaceEnrollResponse } from '../types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function studentDisplayName(e: Etudiant) {
  return `${e.prenom} ${e.nom}`;
}

// ─── Status Card ──────────────────────────────────────────────────────────────

function ModelStatusCard() {
  const { data, isLoading, isError } = useFaceStatus();

  if (isLoading) {
    return (
      <div className="card p-4 animate-pulse">
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-32 mb-2" />
        <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-48" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="card p-4 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-medium">
          <AlertCircle className="h-4 w-4" />
          Service de reconnaissance faciale indisponible
        </div>
        <p className="text-sm text-red-500 dark:text-red-400 mt-1">
          Vérifiez que l'API FastAPI tourne sur le port 8000.
        </p>
      </div>
    );
  }

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              Modèle actif — {data.model_name}
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {data.students_count} étudiant{data.students_count !== 1 ? 's' : ''} enregistré{data.students_count !== 1 ? 's' : ''} &nbsp;·&nbsp; Seuil de reconnaissance : {data.recognition_threshold}
          </p>
        </div>
        <span className="badge badge-success shrink-0">UP</span>
      </div>
    </div>
  );
}

// ─── Enroll Form ──────────────────────────────────────────────────────────────

function EnrollForm() {
  const { data: etudiantsPage } = useEtudiants(0, 500);
  const etudiants = etudiantsPage?.content ?? [];

  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Etudiant | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [result, setResult] = useState<FaceEnrollResponse | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const enroll = useEnrollStudent();

  const filtered = etudiants.filter((e) =>
    studentDisplayName(e).toLowerCase().includes(search.toLowerCase()) ||
    e.cne.toLowerCase().includes(search.toLowerCase())
  );

  function addFiles(incoming: File[]) {
    const images = incoming.filter((f) => f.type.startsWith('image/'));
    setFiles((prev) => {
      const names = new Set(prev.map((f) => f.name));
      return [...prev, ...images.filter((f) => !names.has(f.name))];
    });
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(Array.from(e.dataTransfer.files));
  }, []);

  function removeFile(idx: number) {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || files.length === 0) return;
    setResult(null);
    try {
      const res = await enroll.mutateAsync({
        studentName: studentDisplayName(selected),
        files,
      });
      setResult(res);
      setFiles([]);
    } catch {
      // error shown below
    }
  }

  return (
    <div className="card p-6">
      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
        <UserPlus className="h-4 w-4 text-primary-600" />
        Enregistrer un étudiant
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Student selector */}
        <div className="relative">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Étudiant
          </label>
          <button
            type="button"
            onClick={() => setDropdownOpen((o) => !o)}
            className="input w-full flex items-center justify-between text-left"
          >
            <span className={selected ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400'}>
              {selected ? `${studentDisplayName(selected)} — ${selected.cne}` : 'Sélectionner un étudiant…'}
            </span>
            <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
          </button>

          {dropdownOpen && (
            <div className="absolute z-20 mt-1 w-full rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800 max-h-64 overflow-y-auto">
              <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 p-2">
                <input
                  autoFocus
                  type="text"
                  placeholder="Rechercher…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input w-full text-sm"
                />
              </div>
              {filtered.length === 0 ? (
                <p className="p-3 text-sm text-slate-400 text-center">Aucun résultat</p>
              ) : (
                filtered.map((et) => (
                  <button
                    key={et.id}
                    type="button"
                    onClick={() => {
                      setSelected(et);
                      setDropdownOpen(false);
                      setSearch('');
                    }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-between"
                  >
                    <span className="text-slate-900 dark:text-slate-100">{studentDisplayName(et)}</span>
                    <span className="text-xs text-slate-400">{et.cne}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {selected && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Nom d'identification IA : <span className="font-mono font-medium text-primary-600 dark:text-primary-400">{studentDisplayName(selected)}</span>
          </p>
        )}

        {/* Drop zone */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Photos
          </label>
          <div
            onDrop={onDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onClick={() => fileInputRef.current?.click()}
            className={`relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
              isDragging
                ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20'
                : 'border-slate-200 dark:border-slate-700 hover:border-primary-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
          >
            <ImagePlus className="h-8 w-8 text-slate-300 dark:text-slate-600" />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Glisser-déposer des photos ou <span className="text-primary-600 dark:text-primary-400 font-medium">cliquer ici</span>
            </p>
            <p className="text-xs text-slate-400">JPG, PNG — plusieurs fichiers acceptés</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => addFiles(Array.from(e.target.files ?? []))}
          />
        </div>

        {/* File list */}
        {files.length > 0 && (
          <ul className="space-y-1">
            {files.map((f, i) => (
              <li key={f.name} className="flex items-center gap-2 rounded-lg bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-sm">
                <span className="flex-1 truncate text-slate-700 dark:text-slate-300">{f.name}</span>
                <span className="text-xs text-slate-400">{(f.size / 1024).toFixed(0)} Ko</span>
                <button type="button" onClick={() => removeFile(i)} className="text-slate-400 hover:text-red-500">
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Error */}
        {enroll.isError && (
          <div className="alert alert-error text-sm">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {enroll.error?.message ?? 'Erreur lors de l\'enregistrement'}
          </div>
        )}

        {/* Success */}
        {result && (
          <div className="alert alert-success text-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {result.images_saved} photo{result.images_saved !== 1 ? 's' : ''} sauvegardée{result.images_saved !== 1 ? 's' : ''} pour <strong>{result.student_name}</strong> ({result.total_images} au total).{' '}
            {result.embedding_updated ? 'Embedding mis à jour.' : 'Aucun visage détecté dans les photos.'}
          </div>
        )}

        <button
          type="submit"
          disabled={!selected || files.length === 0 || enroll.isPending}
          className="btn btn-primary w-full"
        >
          {enroll.isPending ? 'Enregistrement…' : 'Enregistrer'}
        </button>
      </form>
    </div>
  );
}

// ─── Students List ────────────────────────────────────────────────────────────

function RegisteredStudentsList() {
  const { data: students, isLoading, isError } = useFaceStudents();
  const deleteStudent = useDeleteRegisteredStudent();
  const rebuild = useRebuildEmbeddings();
  const [rebuildResult, setRebuildResult] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  async function handleRebuild() {
    setRebuildResult(null);
    try {
      const res = await rebuild.mutateAsync();
      setRebuildResult(`${res.rebuilt} embedding${res.rebuilt !== 1 ? 's' : ''} recalculé${res.rebuilt !== 1 ? 's' : ''}.`);
    } catch {
      setRebuildResult('Erreur lors du recalcul.');
    }
  }

  async function handleDelete(name: string) {
    await deleteStudent.mutateAsync(name);
    setConfirmDelete(null);
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Étudiants enregistrés
        </h2>
        <button
          type="button"
          onClick={handleRebuild}
          disabled={rebuild.isPending}
          className="btn btn-secondary btn-sm flex items-center gap-1.5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${rebuild.isPending ? 'animate-spin' : ''}`} />
          {rebuild.isPending ? 'Recalcul…' : 'Recalculer tout'}
        </button>
      </div>

      {rebuildResult && (
        <div className="alert alert-success text-sm mb-4">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {rebuildResult}
        </div>
      )}

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      )}

      {isError && (
        <p className="text-sm text-red-500 dark:text-red-400">
          Impossible de charger la liste (service indisponible).
        </p>
      )}

      {!isLoading && !isError && students?.length === 0 && (
        <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-6">
          Aucun étudiant enregistré. Utilisez le formulaire ci-dessus pour commencer.
        </p>
      )}

      {!isLoading && !isError && students && students.length > 0 && (
        <ul className="divide-y divide-slate-100 dark:divide-slate-700">
          {students.map((s) => (
            <li key={s.name} className="flex items-center gap-3 py-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/30 text-sm font-bold text-primary-700 dark:text-primary-400">
                {s.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{s.name}</p>
                <p className="text-xs text-slate-400">
                  {s.image_count} image{s.image_count !== 1 ? 's' : ''}
                </p>
              </div>
              {s.image_count === 0 && (
                <span className="badge badge-warning text-xs">Sans photo</span>
              )}
              {confirmDelete === s.name ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-red-500">Confirmer ?</span>
                  <button
                    type="button"
                    onClick={() => handleDelete(s.name)}
                    disabled={deleteStudent.isPending}
                    className="text-xs btn btn-danger btn-sm px-2 py-0.5"
                  >
                    Oui
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(null)}
                    className="text-xs btn btn-secondary btn-sm px-2 py-0.5"
                  >
                    Non
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(s.name)}
                  className="btn-icon text-slate-400 hover:text-red-500"
                  title="Supprimer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function FaceRegistrationPage() {
  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <Zap className="h-6 w-6 text-primary-600 dark:text-primary-400" />
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Reconnaissance faciale
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Gérez les photos de référence pour l'identification automatique des étudiants
          </p>
        </div>
      </div>

      <ModelStatusCard />

      <div className="grid gap-6 lg:grid-cols-2">
        <EnrollForm />
        <RegisteredStudentsList />
      </div>
    </div>
  );
}
