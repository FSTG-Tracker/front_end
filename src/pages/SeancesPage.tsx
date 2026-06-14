import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  MapPin,
  User,
  ListChecks,
  Search,
  Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  useSeances,
  useCreateSeance,
  useUpdateSeance,
  useDeleteSeance,
} from '../hooks/useSeances';
import { useProfesseurs, useSalles, useModules } from '../hooks/useUniversity';
import { ApiError } from '../api/client';
import type { Seance, SeanceRequest } from '../types';

const EMPTY_FORM: SeanceRequest = {
  moduleId: 0,
  professeurId: 0,
  salleId: 0,
  dateDebut: '',
  dateFin: '',
  active: true,
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function toInputDateTime(iso: string) {
  if (!iso) return '';
  return iso.slice(0, 16);
}

// ─── Confirmation modal ───────────────────────────────────────────────────────

function ConfirmModal({
  title,
  message,
  onConfirm,
  onCancel,
  loading,
}: {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}) {
  return (
    <div className="modal-overlay">
      <div className="modal-content max-w-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
          <Trash2 className="h-5 w-5 text-red-600 dark:text-red-400" />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{message}</p>
        <div className="mt-6 flex gap-3">
          <button type="button" className="btn-secondary flex-1" onClick={onCancel} disabled={loading}>
            Annuler
          </button>
          <button type="button" className="btn-danger flex-1" onClick={onConfirm} disabled={loading}>
            {loading ? 'Suppression…' : 'Supprimer'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Seance Form Modal ────────────────────────────────────────────────────────

function SeanceModal({
  initial,
  onClose,
}: {
  initial?: Seance;
  onClose: () => void;
}) {
  const { user, hasRole } = useAuth();
  const isProfesseur = hasRole('PROFESSEUR') && !hasRole('ADMIN');
  const isEdit = !!initial;
  const [form, setForm] = useState<SeanceRequest>(() => {
    if (initial) {
      return {
        moduleId: initial.moduleId,
        professeurId: initial.professeurId,
        salleId: initial.salleId,
        dateDebut: toInputDateTime(initial.dateDebut),
        dateFin: toInputDateTime(initial.dateFin),
        active: initial.active,
      };
    }
    return {
      ...EMPTY_FORM,
      professeurId: isProfesseur && user ? user.id : 0,
    };
  });
  const [error, setError] = useState<string | null>(null);

  const createMut = useCreateSeance();
  const updateMut = useUpdateSeance();
  const modulesQ = useModules();
  const professeursQ = useProfesseurs(0, 100);
  const sallesQ = useSalles();

  const isPending = createMut.isPending || updateMut.isPending;

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    setError(null);
    try {
      if (isEdit && initial) {
        await updateMut.mutateAsync({ id: initial.id, data: form });
      } else {
        await createMut.mutateAsync(form);
      }
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur');
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {isEdit ? 'Modifier la séance' : 'Nouvelle séance'}
          </h3>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          <div>
            <label className="label">Module</label>
            <select
              className="input"
              value={form.moduleId || ''}
              onChange={(e) => setForm({ ...form, moduleId: Number(e.target.value) })}
              required
            >
              <option value="">Choisir un module</option>
              {modulesQ.data?.content.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nom} {m.filiereNom ? `(${m.filiereNom})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Professeur</label>
              {isProfesseur ? (
                <div className="input flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 cursor-not-allowed">
                  <User className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>{user?.prenom} {user?.nom}</span>
                </div>
              ) : (
                <select
                  className="input"
                  value={form.professeurId || ''}
                  onChange={(e) => setForm({ ...form, professeurId: Number(e.target.value) })}
                  required
                >
                  <option value="">Choisir un professeur</option>
                  {professeursQ.data?.content.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.prenom} {p.nom}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div>
              <label className="label">Salle</label>
              <select
                className="input"
                value={form.salleId || ''}
                onChange={(e) => setForm({ ...form, salleId: Number(e.target.value) })}
                required
              >
                <option value="">Choisir une salle</option>
                {sallesQ.data?.content.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nom} ({s.type})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Date de début</label>
              <input
                type="datetime-local"
                className="input"
                value={form.dateDebut}
                onChange={(e) => setForm({ ...form, dateDebut: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Date de fin</label>
              <input
                type="datetime-local"
                className="input"
                value={form.dateFin}
                onChange={(e) => setForm({ ...form, dateFin: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              id="active"
              type="checkbox"
              checked={form.active ?? true}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
            />
            <label htmlFor="active" className="text-sm text-slate-700 dark:text-slate-300">
              Séance active
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={isPending}>
              {isPending ? 'Enregistrement…' : isEdit ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function SeancesPage() {
  const { hasRole } = useAuth();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Seance | undefined>();
  const [deleting, setDeleting] = useState<Seance | undefined>();

  const seancesQ = useSeances(page, 20);
  const deleteMut = useDeleteSeance();

  const allSeances = seancesQ.data?.content ?? [];
  const filtered = search
    ? allSeances.filter(
        (s) =>
          s.moduleNom.toLowerCase().includes(search.toLowerCase()) ||
          s.professeurNom.toLowerCase().includes(search.toLowerCase()) ||
          s.salleNom.toLowerCase().includes(search.toLowerCase())
      )
    : allSeances;

  const totalPages = seancesQ.data?.totalPages ?? 1;
  const canCreate = hasRole('ADMIN', 'PROFESSEUR');
  const canDelete = hasRole('ADMIN');

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteMut.mutateAsync(deleting.id);
      setDeleting(undefined);
    } catch {}
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="page-title">Séances</h2>
          <p className="page-subtitle">
            {seancesQ.data?.totalElements ?? 0} séances planifiées
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            className="btn-primary"
            onClick={() => { setEditing(undefined); setShowModal(true); }}
          >
            <Plus className="h-4 w-4" />
            Nouvelle séance
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          className="input pl-9"
          placeholder="Rechercher module, prof, salle…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      {seancesQ.isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 text-center">
          <CalendarDays className="mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" />
          <p className="font-medium text-slate-600 dark:text-slate-400">Aucune séance trouvée</p>
          {canCreate && (
            <button
              type="button"
              className="btn-primary mt-4"
              onClick={() => { setEditing(undefined); setShowModal(true); }}
            >
              <Plus className="h-4 w-4" />
              Créer une séance
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Module</th>
                  <th>Professeur</th>
                  <th>Salle</th>
                  <th>Début</th>
                  <th>Fin</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400">
                          <CalendarDays className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 dark:text-slate-100">
                            {s.moduleNom}
                          </p>
                          {s.filiereNom && (
                            <p className="text-xs text-slate-500">{s.filiereNom}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        {s.professeurNom}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {s.salleNom}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-xs">{formatDate(s.dateDebut)}</span>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs">{formatDate(s.dateFin)}</span>
                    </td>
                    <td>
                      <span className={s.active ? 'badge-success' : 'badge-neutral'}>
                        {s.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Link
                          to={`/attendance/status?seance=${s.id}`}
                          className="btn-icon"
                          title="Statut présence"
                        >
                          <ListChecks className="h-4 w-4" />
                        </Link>
                        {canCreate && (
                          <button
                            type="button"
                            className="btn-icon"
                            title="Modifier"
                            onClick={() => { setEditing(s); setShowModal(true); }}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            className="btn-icon text-red-500 hover:text-red-700"
                            title="Supprimer"
                            onClick={() => setDeleting(s)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
              <span>
                Page {page + 1} sur {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn-secondary px-3 py-1.5 text-xs"
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                >
                  Précédent
                </button>
                <button
                  type="button"
                  className="btn-secondary px-3 py-1.5 text-xs"
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modals */}
      {showModal && (
        <SeanceModal
          initial={editing}
          onClose={() => { setShowModal(false); setEditing(undefined); }}
        />
      )}
      {deleting && (
        <ConfirmModal
          title="Supprimer la séance"
          message={`Voulez-vous vraiment supprimer la séance "${deleting.moduleNom}" ? Cette action est irréversible.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(undefined)}
          loading={deleteMut.isPending}
        />
      )}
    </div>
  );
}
