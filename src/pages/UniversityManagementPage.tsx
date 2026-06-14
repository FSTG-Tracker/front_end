import { useState } from 'react';
import {
  GraduationCap,
  Users,
  BookOpen,
  Building,
  Building2,
  MapPin,
  Pencil,
  Trash2,
  X,
  Search,
  UserPlus,
  UserMinus,
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  useEtudiants,
  useProfesseurs,
  useFilieres,
  useDepartements,
  useModules,
  useSalles,
  useCreateEtudiant,
  useUpdateEtudiant,
  useDeleteEtudiant,
  useCreateProfesseur,
  useUpdateProfesseur,
  useDeleteProfesseur,
  useCreateFiliere,
  useUpdateFiliere,
  useDeleteFiliere,
  useCreateDepartement,
  useUpdateDepartement,
  useDeleteDepartement,
  useCreateModule,
  useUpdateModule,
  useDeleteModule,
  useModuleEtudiants,
  useAddEtudiantToModule,
  useRemoveEtudiantFromModule,
  useImportModuleCsv,
  useCreateSalle,
  useUpdateSalle,
  useDeleteSalle,
} from '../hooks/useUniversity';
import { ApiError } from '../api/client';
import type {
  CsvImportResult,
  Etudiant,
  EtudiantRequest,
  Professeur,
  ProfesseurRequest,
  Filiere,
  FiliereRequest,
  Departement,
  DepartementRequest,
  Module,
  ModuleRequest,
  Salle,
  SalleRequest,
  TypeSalle,
} from '../types';

// ─── Generic helpers ──────────────────────────────────────────────────────────

function ConfirmDelete({
  name,
  onConfirm,
  onCancel,
  loading,
}: {
  name: string;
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
        <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
          Confirmer la suppression
        </h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Supprimer <strong>{name}</strong> ? Action irréversible.
        </p>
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

// ─── Tabs definition ──────────────────────────────────────────────────────────

const TABS = [
  { key: 'students', label: 'Étudiants', icon: <GraduationCap className="h-4 w-4" /> },
  { key: 'professors', label: 'Professeurs', icon: <Users className="h-4 w-4" /> },
  { key: 'filieres', label: 'Filières', icon: <BookOpen className="h-4 w-4" /> },
  { key: 'departements', label: 'Départements', icon: <Building2 className="h-4 w-4" /> },
  { key: 'modules', label: 'Modules', icon: <Building className="h-4 w-4" /> },
  { key: 'salles', label: 'Salles', icon: <MapPin className="h-4 w-4" /> },
] as const;

type TabKey = (typeof TABS)[number]['key'];

// ─── Students tab ─────────────────────────────────────────────────────────────

function StudentsTab() {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<EtudiantRequest>({
    nom: '', prenom: '', email: '', password: '', cne: '', filiereId: undefined,
  });
  const [editing, setEditing] = useState<Etudiant | null>(null);
  const [deleting, setDeleting] = useState<Etudiant | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const q = useEtudiants(0, 100);
  const filieresQ = useFilieres();
  const createMut = useCreateEtudiant();
  const updateMut = useUpdateEtudiant();
  const deleteMut = useDeleteEtudiant();

  const items = (q.data?.content ?? []).filter(
    (s) =>
      !search ||
      `${s.prenom} ${s.nom}`.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.cne.toLowerCase().includes(search.toLowerCase())
  );

  function startEdit(item: Etudiant) {
    setEditing(item);
    setForm({
      nom: item.nom,
      prenom: item.prenom,
      email: item.email,
      password: '',
      cne: item.cne,
      filiereId: item.filiereId,
    });
  }

  function resetForm() {
    setEditing(null);
    setForm({ nom: '', prenom: '', email: '', password: '', cne: '', filiereId: undefined });
    setFormError(null);
  }

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    setFormError(null);
    setSuccess(null);
    try {
      if (editing) {
        const { password, ...rest } = form;
        await updateMut.mutateAsync({ id: editing.id, data: password ? form : rest });
        setSuccess(`Étudiant ${form.prenom} ${form.nom} modifié.`);
      } else {
        await createMut.mutateAsync(form);
        setSuccess(`Étudiant ${form.prenom} ${form.nom} créé.`);
      }
      resetForm();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur');
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteMut.mutateAsync(deleting.id);
      setDeleting(null);
    } catch (err) {
      setDeleting(null);
      setFormError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur lors de la suppression');
    }
  }

  const isPending = createMut.isPending || updateMut.isPending;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            className="input pl-9"
            placeholder="Rechercher étudiant…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>CNE</th>
                <th>Filière</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {q.isLoading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">Chargement…</td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">Aucun étudiant</td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td className="font-medium text-slate-900 dark:text-slate-100">
                      {item.prenom} {item.nom}
                    </td>
                    <td>{item.email}</td>
                    <td>{item.cne}</td>
                    <td>{item.filiereNom ?? '—'}</td>
                    <td>
                      <div className="flex gap-1">
                        <button type="button" className="btn-icon" onClick={() => startEdit(item)}>
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="btn-icon text-red-500"
                          onClick={() => setDeleting(item)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
            {editing ? 'Modifier' : 'Ajouter un étudiant'}
          </h3>
          {editing && (
            <button type="button" className="btn-icon" onClick={resetForm}>
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {success && (
          <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-900/20 dark:text-emerald-400">
            {success}
          </div>
        )}
        {formError && (
          <div className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400">
            {formError}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Prénom</label>
              <input type="text" className="input" value={form.prenom}
                onChange={(e) => setForm({ ...form, prenom: e.target.value })} required />
            </div>
            <div>
              <label className="label">Nom</label>
              <input type="text" className="input" value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">CNE</label>
              <input type="text" className="input" value={form.cne}
                onChange={(e) => setForm({ ...form, cne: e.target.value })} required={!editing} />
            </div>
            <div>
              <label className="label">{editing ? 'Nouveau mot de passe (optionnel)' : 'Mot de passe'}</label>
              <input type="password" className="input" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required={!editing} minLength={8} />
            </div>
          </div>
          <div>
            <label className="label">Filière</label>
            <select className="input" value={form.filiereId ?? ''}
              onChange={(e) => setForm({ ...form, filiereId: e.target.value ? Number(e.target.value) : undefined })}>
              <option value="">Aucune filière</option>
              {filieresQ.data?.content.map((f) => (
                <option key={f.id} value={f.id}>{f.nom}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-1">
            {editing && (
              <button type="button" className="btn-secondary flex-1" onClick={resetForm}>Annuler</button>
            )}
            <button type="submit" className="btn-primary flex-1" disabled={isPending}>
              {isPending ? 'Enregistrement…' : editing ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      </div>

      {deleting && (
        <ConfirmDelete
          name={`${deleting.prenom} ${deleting.nom}`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
          loading={deleteMut.isPending}
        />
      )}
    </div>
  );
}

// ─── Professors tab ───────────────────────────────────────────────────────────

function ProfessorsTab() {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<ProfesseurRequest>({
    nom: '', prenom: '', email: '', password: '', departementId: undefined,
  });
  const [editing, setEditing] = useState<Professeur | null>(null);
  const [deleting, setDeleting] = useState<Professeur | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const q = useProfesseurs(0, 100);
  const departementsQ = useDepartements();
  const createMut = useCreateProfesseur();
  const updateMut = useUpdateProfesseur();
  const deleteMut = useDeleteProfesseur();

  const items = (q.data?.content ?? []).filter(
    (p) =>
      !search ||
      `${p.prenom} ${p.nom}`.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase())
  );

  function startEdit(item: Professeur) {
    setEditing(item);
    setForm({ nom: item.nom, prenom: item.prenom, email: item.email, password: '', departementId: item.departementId });
  }

  function resetForm() {
    setEditing(null);
    setForm({ nom: '', prenom: '', email: '', password: '', departementId: undefined });
    setFormError(null);
  }

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    setFormError(null);
    setSuccess(null);
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, data: form });
        setSuccess(`Professeur ${form.prenom} ${form.nom} modifié.`);
      } else {
        await createMut.mutateAsync(form);
        setSuccess(`Professeur ${form.prenom} ${form.nom} créé.`);
      }
      resetForm();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur');
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try { await deleteMut.mutateAsync(deleting.id); setDeleting(null); } catch (err) { setDeleting(null); setFormError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur lors de la suppression'); }
  }

  const isPending = createMut.isPending || updateMut.isPending;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input type="search" className="input pl-9" placeholder="Rechercher professeur…"
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Nom</th><th>Email</th><th>Département</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {q.isLoading ? (
                <tr><td colSpan={4} className="py-8 text-center text-slate-500">Chargement…</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={4} className="py-8 text-center text-slate-500">Aucun professeur</td></tr>
              ) : items.map((item) => (
                <tr key={item.id}>
                  <td className="font-medium text-slate-900 dark:text-slate-100">{item.prenom} {item.nom}</td>
                  <td>{item.email}</td>
                  <td>{item.departementNom ?? '—'}</td>
                  <td>
                    <div className="flex gap-1">
                      <button type="button" className="btn-icon" onClick={() => startEdit(item)}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" className="btn-icon text-red-500" onClick={() => setDeleting(item)}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
            {editing ? 'Modifier' : 'Ajouter un professeur'}
          </h3>
          {editing && <button type="button" className="btn-icon" onClick={resetForm}><X className="h-4 w-4" /></button>}
        </div>
        {success && (
          <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-900/20 dark:text-emerald-400">{success}</div>
        )}
        {formError && (
          <div className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400">{formError}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Prénom</label>
              <input type="text" className="input" value={form.prenom}
                onChange={(e) => setForm({ ...form, prenom: e.target.value })} required />
            </div>
            <div>
              <label className="label">Nom</label>
              <input type="text" className="input" value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div>
            <label className="label">{editing ? 'Nouveau mot de passe (optionnel)' : 'Mot de passe'}</label>
            <input type="password" className="input" value={form.password ?? ''}
              onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={8} />
          </div>
          <div>
            <label className="label">Département</label>
            <select className="input" value={form.departementId ?? ''}
              onChange={(e) => setForm({ ...form, departementId: e.target.value ? Number(e.target.value) : undefined })}>
              <option value="">Aucun département</option>
              {departementsQ.data?.content.map((d) => (
                <option key={d.id} value={d.id}>{d.nom}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-1">
            {editing && <button type="button" className="btn-secondary flex-1" onClick={resetForm}>Annuler</button>}
            <button type="submit" className="btn-primary flex-1" disabled={isPending}>
              {isPending ? 'Enregistrement…' : editing ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      </div>

      {deleting && (
        <ConfirmDelete
          name={`${deleting.prenom} ${deleting.nom}`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
          loading={deleteMut.isPending}
        />
      )}
    </div>
  );
}

// ─── Generic simple CRUD tab ──────────────────────────────────────────────────
// Used for Filières, Départements, Modules

function SimpleTab<T extends { id: number; nom: string }, R>({
  items,
  loading,
  columns,
  renderRow,
  renderExtraActions,
  formFields,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  form: _form,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  setForm: _setForm,
  editing,
  setEditing,
  deleting,
  setDeleting,
  onSubmit,
  onDelete,
  isPending,
  isDeleting,
  emptyLabel,
  createLabel,
  editLabel,
  success,
  formError,
  searchValue,
  onSearch,
}: {
  items: T[];
  loading: boolean;
  columns: string[];
  renderRow: (item: T) => React.ReactNode[];
  renderExtraActions?: (item: T) => React.ReactNode;
  formFields: React.ReactNode;
  form: R;
  setForm: (f: R) => void;
  editing: T | null;
  setEditing: (item: T | null) => void;
  deleting: T | null;
  setDeleting: (item: T | null) => void;
  onSubmit: (e: { preventDefault(): void }) => void;
  onDelete: () => void;
  isPending: boolean;
  isDeleting: boolean;
  emptyLabel: string;
  createLabel: string;
  editLabel: string;
  success: string | null;
  formError: string | null;
  searchValue: string;
  onSearch: (v: string) => void;
}) {
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input type="search" className="input pl-9" placeholder={`Rechercher ${emptyLabel.toLowerCase()}…`}
            value={searchValue} onChange={(e) => onSearch(e.target.value)} />
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                {columns.map((c) => <th key={c}>{c}</th>)}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={columns.length + 1} className="py-8 text-center text-slate-500">Chargement…</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={columns.length + 1} className="py-8 text-center text-slate-500">Aucun {emptyLabel.toLowerCase()}</td></tr>
              ) : items.map((item) => (
                <tr key={item.id}>
                  {renderRow(item).map((cell, i) => <td key={i}>{cell}</td>)}
                  <td>
                    <div className="flex gap-1">
                      {renderExtraActions && renderExtraActions(item)}
                      <button type="button" className="btn-icon" onClick={() => setEditing(item)}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" className="btn-icon text-red-500" onClick={() => setDeleting(item)}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
            {editing ? editLabel : createLabel}
          </h3>
          {editing && (
            <button type="button" className="btn-icon" onClick={() => setEditing(null)}>
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {success && (
          <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-900/20 dark:text-emerald-400">{success}</div>
        )}
        {formError && (
          <div className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400">{formError}</div>
        )}
        <form onSubmit={onSubmit} className="space-y-3">
          {formFields}
          <div className="flex gap-3 pt-1">
            {editing && (
              <button type="button" className="btn-secondary flex-1" onClick={() => setEditing(null)}>
                Annuler
              </button>
            )}
            <button type="submit" className="btn-primary flex-1" disabled={isPending}>
              {isPending ? 'Enregistrement…' : editing ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      </div>

      {deleting && (
        <ConfirmDelete
          name={deleting.nom}
          onConfirm={onDelete}
          onCancel={() => setDeleting(null)}
          loading={isDeleting}
        />
      )}
    </div>
  );
}

// ─── Filières tab ─────────────────────────────────────────────────────────────

function FilieresTab() {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<FiliereRequest>({ nom: '', departementId: undefined });
  const [editing, setEditing] = useState<Filiere | null>(null);
  const [deleting, setDeleting] = useState<Filiere | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const q = useFilieres();
  const departementsQ = useDepartements();
  const createMut = useCreateFiliere();
  const updateMut = useUpdateFiliere();
  const deleteMut = useDeleteFiliere();

  const items = (q.data?.content ?? []).filter(
    (f) => !search || f.nom.toLowerCase().includes(search.toLowerCase())
  );

  function handleEdit(item: Filiere) {
    setEditing(item);
    setForm({ nom: item.nom, departementId: item.departementId });
  }

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    setFormError(null); setSuccess(null);
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, data: form });
        setSuccess(`Filière "${form.nom}" modifiée.`);
      } else {
        await createMut.mutateAsync(form);
        setSuccess(`Filière "${form.nom}" créée.`);
      }
      setEditing(null);
      setForm({ nom: '', departementId: undefined });
    } catch (err) {
      setFormError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur');
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try { await deleteMut.mutateAsync(deleting.id); setDeleting(null); } catch (err) { setDeleting(null); setFormError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur lors de la suppression'); }
  }

  return (
    <SimpleTab<Filiere, FiliereRequest>
      items={items}
      loading={q.isLoading}
      columns={['Nom', 'Département']}
      renderRow={(item) => [
        <span className="font-medium text-slate-900 dark:text-slate-100">{item.nom}</span>,
        item.departementNom ?? '—',
      ]}
      formFields={
        <>
          <div>
            <label className="label">Nom de la filière</label>
            <input type="text" className="input" value={form.nom}
              onChange={(e) => setForm({ ...form, nom: e.target.value })} required />
          </div>
          <div>
            <label className="label">Département</label>
            <select className="input" value={form.departementId ?? ''}
              onChange={(e) => setForm({ ...form, departementId: e.target.value ? Number(e.target.value) : undefined })}>
              <option value="">Aucun département</option>
              {departementsQ.data?.content.map((d) => (
                <option key={d.id} value={d.id}>{d.nom}</option>
              ))}
            </select>
          </div>
        </>
      }
      form={form}
      setForm={setForm}
      editing={editing}
      setEditing={(item) => { if (item) handleEdit(item); else { setEditing(null); setForm({ nom: '', departementId: undefined }); } }}
      deleting={deleting}
      setDeleting={setDeleting}
      onSubmit={handleSubmit}
      onDelete={handleDelete}
      isPending={createMut.isPending || updateMut.isPending}
      isDeleting={deleteMut.isPending}
      emptyLabel="Filière"
      createLabel="Ajouter une filière"
      editLabel="Modifier la filière"
      success={success}
      formError={formError}
      searchValue={search}
      onSearch={setSearch}
    />
  );
}

// ─── Departements tab ─────────────────────────────────────────────────────────

function DepartementsTab() {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<DepartementRequest>({ nom: '' });
  const [editing, setEditing] = useState<Departement | null>(null);
  const [deleting, setDeleting] = useState<Departement | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const q = useDepartements();
  const createMut = useCreateDepartement();
  const updateMut = useUpdateDepartement();
  const deleteMut = useDeleteDepartement();

  const items = (q.data?.content ?? []).filter(
    (d) => !search || d.nom.toLowerCase().includes(search.toLowerCase())
  );

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    setFormError(null); setSuccess(null);
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, data: form });
        setSuccess(`Département "${form.nom}" modifié.`);
      } else {
        await createMut.mutateAsync(form);
        setSuccess(`Département "${form.nom}" créé.`);
      }
      setEditing(null);
      setForm({ nom: '' });
    } catch (err) {
      setFormError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur');
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try { await deleteMut.mutateAsync(deleting.id); setDeleting(null); } catch (err) { setDeleting(null); setFormError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur lors de la suppression'); }
  }

  return (
    <SimpleTab<Departement, DepartementRequest>
      items={items}
      loading={q.isLoading}
      columns={['Nom']}
      renderRow={(item) => [
        <span className="font-medium text-slate-900 dark:text-slate-100">{item.nom}</span>,
      ]}
      formFields={
        <div>
          <label className="label">Nom du département</label>
          <input type="text" className="input" value={form.nom}
            onChange={(e) => setForm({ nom: e.target.value })} required />
        </div>
      }
      form={form}
      setForm={setForm}
      editing={editing}
      setEditing={(item) => {
        if (item) { setEditing(item); setForm({ nom: item.nom }); }
        else { setEditing(null); setForm({ nom: '' }); }
      }}
      deleting={deleting}
      setDeleting={setDeleting}
      onSubmit={handleSubmit}
      onDelete={handleDelete}
      isPending={createMut.isPending || updateMut.isPending}
      isDeleting={deleteMut.isPending}
      emptyLabel="Département"
      createLabel="Ajouter un département"
      editLabel="Modifier le département"
      success={success}
      formError={formError}
      searchValue={search}
      onSearch={setSearch}
    />
  );
}

// ─── Module students modal ────────────────────────────────────────────────────

function downloadCsvTemplate() {
  const content = 'cne\nG123456789\nG987654321';
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'modele_import_etudiants.csv';
  a.click();
  URL.revokeObjectURL(url);
}

function ModuleStudentsModal({ module, onClose }: { module: Module; onClose: () => void }) {
  const [search, setSearch] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [importResult, setImportResult] = useState<CsvImportResult | null>(null);

  const enrolledQ = useModuleEtudiants(module.id);
  const allQ = useEtudiants(0, 500);
  const addMut = useAddEtudiantToModule();
  const removeMut = useRemoveEtudiantFromModule();
  const importMut = useImportModuleCsv();

  const enrolled = enrolledQ.data ?? [];
  const enrolledIds = new Set(enrolled.map((e) => e.id));

  const available = (allQ.data?.content ?? []).filter(
    (e) =>
      !enrolledIds.has(e.id) &&
      (!search ||
        `${e.prenom} ${e.nom} ${e.cne}`.toLowerCase().includes(search.toLowerCase()))
  );

  function handleFile(file: File) {
    setImportResult(null);
    importMut.mutate(
      { moduleId: module.id, file },
      { onSuccess: (r) => setImportResult(r) }
    );
  }

  function onFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
    e.target.value = '';
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content w-full max-w-3xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-700">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Gestion des étudiants
            </h3>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Module : <span className="font-medium text-primary-700 dark:text-primary-300">{module.nom}</span>
            </p>
          </div>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* CSV import zone */}
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-uca-600" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Import CSV
              </span>
            </div>
            <button
              type="button"
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-primary-600 dark:text-slate-400"
              onClick={downloadCsvTemplate}
            >
              <FileText className="h-3.5 w-3.5" />
              Télécharger le modèle
            </button>
          </div>

          {/* Drop zone */}
          <label
            className={`flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-5 transition-colors ${
              isDragging
                ? 'border-primary-400 bg-primary-50 dark:border-primary-500 dark:bg-primary-900/20'
                : 'border-slate-300 hover:border-primary-300 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700/30'
            }`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
          >
            <input type="file" accept=".csv,.txt" className="sr-only" onChange={onFileInput} />
            {importMut.isPending ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
            ) : (
              <Upload className="h-6 w-6 text-slate-400" />
            )}
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {importMut.isPending
                ? 'Import en cours…'
                : 'Glisser un fichier CSV ou cliquer pour sélectionner'}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Colonne requise : <code className="rounded bg-slate-100 px-1 dark:bg-slate-700">cne</code>
            </p>
          </label>

          {/* Import result */}
          {importResult && (
            <div className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                {importResult.imported} étudiant{importResult.imported !== 1 ? 's' : ''} importé{importResult.imported !== 1 ? 's' : ''} et inscrits aux séances existantes
              </div>
              {importResult.alreadyEnrolled.length > 0 && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Déjà inscrits : {importResult.alreadyEnrolled.join(', ')}
                </p>
              )}
              {importResult.notFound.length > 0 && (
                <div className="flex items-start gap-1.5 text-xs text-red-600 dark:text-red-400">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>CNE introuvables : {importResult.notFound.join(', ')}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {/* Left: enrolled */}
          <div>
            <div className="mb-2 flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-primary-600" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Inscrits ({enrolled.length})
              </span>
            </div>
            <div className="max-h-60 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700">
              {enrolledQ.isLoading ? (
                <p className="p-4 text-center text-sm text-slate-500">Chargement…</p>
              ) : enrolled.length === 0 ? (
                <p className="p-4 text-center text-sm text-slate-500">Aucun étudiant inscrit</p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-700">
                  {enrolled.map((e) => (
                    <li key={e.id} className="flex items-center justify-between px-3 py-2">
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {e.prenom} {e.nom}
                        </p>
                        <p className="text-xs text-slate-500">{e.cne}</p>
                      </div>
                      <button
                        type="button"
                        className="btn-icon text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                        title="Retirer"
                        disabled={removeMut.isPending}
                        onClick={() => removeMut.mutate({ moduleId: module.id, etudiantId: e.id })}
                      >
                        <UserMinus className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Right: available to add */}
          <div>
            <div className="mb-2 flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Ajouter un étudiant
              </span>
            </div>
            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                className="input pl-9 text-sm"
                placeholder="Rechercher par nom ou CNE…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="max-h-52 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700">
              {allQ.isLoading ? (
                <p className="p-4 text-center text-sm text-slate-500">Chargement…</p>
              ) : available.length === 0 ? (
                <p className="p-4 text-center text-sm text-slate-500">
                  {search ? 'Aucun résultat' : 'Tous les étudiants sont déjà inscrits'}
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-700">
                  {available.map((e) => (
                    <li key={e.id} className="flex items-center justify-between px-3 py-2">
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {e.prenom} {e.nom}
                        </p>
                        <p className="text-xs text-slate-500">{e.cne} {e.filiereNom ? `· ${e.filiereNom}` : ''}</p>
                      </div>
                      <button
                        type="button"
                        className="btn-icon text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"
                        title="Inscrire"
                        disabled={addMut.isPending}
                        onClick={() => addMut.mutate({ moduleId: module.id, etudiantId: e.id })}
                      >
                        <UserPlus className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end border-t border-slate-200 pt-4 dark:border-slate-700">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Modules tab ──────────────────────────────────────────────────────────────

function ModulesTab() {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<ModuleRequest>({ nom: '', filiereId: undefined, professeurId: undefined });
  const [editing, setEditing] = useState<Module | null>(null);
  const [deleting, setDeleting] = useState<Module | null>(null);
  const [managingStudents, setManagingStudents] = useState<Module | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const q = useModules();
  const filieresQ = useFilieres();
  const professeursQ = useProfesseurs(0, 200);
  const createMut = useCreateModule();
  const updateMut = useUpdateModule();
  const deleteMut = useDeleteModule();

  const items = (q.data?.content ?? []).filter(
    (m) => !search || m.nom.toLowerCase().includes(search.toLowerCase())
  );

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    setFormError(null); setSuccess(null);
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, data: form });
        setSuccess(`Module "${form.nom}" modifié.`);
      } else {
        await createMut.mutateAsync(form);
        setSuccess(`Module "${form.nom}" créé.`);
      }
      setEditing(null);
      setForm({ nom: '', filiereId: undefined, professeurId: undefined });
    } catch (err) {
      setFormError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur');
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try { await deleteMut.mutateAsync(deleting.id); setDeleting(null); } catch (err) { setDeleting(null); setFormError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur lors de la suppression'); }
  }

  return (
    <>
      {managingStudents && (
        <ModuleStudentsModal module={managingStudents} onClose={() => setManagingStudents(null)} />
      )}
    <SimpleTab<Module, ModuleRequest>
      items={items}
      loading={q.isLoading}
      columns={['Nom', 'Filière', 'Professeur']}
      renderRow={(item) => [
        <span className="font-medium text-slate-900 dark:text-slate-100">{item.nom}</span>,
        item.filiereNom ?? '—',
        item.professeurNom ?? '—',
      ]}
      renderExtraActions={(item) => (
        <button
          type="button"
          className="btn-icon text-primary-600 dark:text-primary-400"
          title="Gérer les étudiants inscrits"
          onClick={() => setManagingStudents(item)}
        >
          <GraduationCap className="h-4 w-4" />
        </button>
      )}
      formFields={
        <>
          <div>
            <label className="label">Nom du module</label>
            <input type="text" className="input" value={form.nom}
              onChange={(e) => setForm({ ...form, nom: e.target.value })} required />
          </div>
          <div>
            <label className="label">Filière</label>
            <select className="input" value={form.filiereId ?? ''}
              onChange={(e) => setForm({ ...form, filiereId: e.target.value ? Number(e.target.value) : undefined })}>
              <option value="">Aucune filière</option>
              {filieresQ.data?.content.map((f) => (
                <option key={f.id} value={f.id}>{f.nom}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Professeur responsable</label>
            <select className="input" value={form.professeurId ?? ''}
              onChange={(e) => setForm({ ...form, professeurId: e.target.value ? Number(e.target.value) : undefined })}>
              <option value="">Aucun professeur</option>
              {professeursQ.data?.content.map((p) => (
                <option key={p.id} value={p.id}>{p.prenom} {p.nom}</option>
              ))}
            </select>
          </div>
        </>
      }
      form={form}
      setForm={setForm}
      editing={editing}
      setEditing={(item) => {
        if (item) { setEditing(item); setForm({ nom: item.nom, filiereId: item.filiereId, professeurId: item.professeurId }); }
        else { setEditing(null); setForm({ nom: '', filiereId: undefined, professeurId: undefined }); }
      }}
      deleting={deleting}
      setDeleting={setDeleting}
      onSubmit={handleSubmit}
      onDelete={handleDelete}
      isPending={createMut.isPending || updateMut.isPending}
      isDeleting={deleteMut.isPending}
      emptyLabel="Module"
      createLabel="Ajouter un module"
      editLabel="Modifier le module"
      success={success}
      formError={formError}
      searchValue={search}
      onSearch={setSearch}
    />
    </>
  );
}

// ─── Salles tab ───────────────────────────────────────────────────────────────

const TYPE_SALLE_LABELS: Record<TypeSalle, string> = {
  AMPHI: 'Amphithéâtre',
  COURS: 'Salle de cours',
  TD: 'Salle TD',
  TP: 'Salle TP',
  LABORATOIRE: 'Laboratoire',
};

function SallesTab() {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<SalleRequest>({ nom: '', type: 'COURS', capacite: undefined });
  const [editing, setEditing] = useState<Salle | null>(null);
  const [deleting, setDeleting] = useState<Salle | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const q = useSalles();
  const createMut = useCreateSalle();
  const updateMut = useUpdateSalle();
  const deleteMut = useDeleteSalle();

  const items = (q.data?.content ?? []).filter(
    (s) => !search || s.nom.toLowerCase().includes(search.toLowerCase())
  );

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    setFormError(null); setSuccess(null);
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, data: form });
        setSuccess(`Salle "${form.nom}" modifiée.`);
      } else {
        await createMut.mutateAsync(form);
        setSuccess(`Salle "${form.nom}" créée.`);
      }
      setEditing(null);
      setForm({ nom: '', type: 'COURS', capacite: undefined });
    } catch (err) {
      setFormError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur');
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try { await deleteMut.mutateAsync(deleting.id); setDeleting(null); } catch (err) { setDeleting(null); setFormError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur lors de la suppression'); }
  }

  return (
    <SimpleTab<Salle, SalleRequest>
      items={items}
      loading={q.isLoading}
      columns={['Nom', 'Type', 'Capacité']}
      renderRow={(item) => [
        <span className="font-medium text-slate-900 dark:text-slate-100">{item.nom}</span>,
        <span className="badge-neutral">{TYPE_SALLE_LABELS[item.type] ?? item.type}</span>,
        item.capacite ?? '—',
      ]}
      formFields={
        <>
          <div>
            <label className="label">Nom de la salle</label>
            <input type="text" className="input" value={form.nom}
              onChange={(e) => setForm({ ...form, nom: e.target.value })} required />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Type</label>
              <select className="input" value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as TypeSalle })}>
                {Object.entries(TYPE_SALLE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Capacité (optionnel)</label>
              <input type="number" className="input" min={1} value={form.capacite ?? ''}
                onChange={(e) => setForm({ ...form, capacite: e.target.value ? Number(e.target.value) : undefined })} />
            </div>
          </div>
        </>
      }
      form={form}
      setForm={setForm}
      editing={editing}
      setEditing={(item) => {
        if (item) { setEditing(item); setForm({ nom: item.nom, type: item.type, capacite: item.capacite }); }
        else { setEditing(null); setForm({ nom: '', type: 'COURS', capacite: undefined }); }
      }}
      deleting={deleting}
      setDeleting={setDeleting}
      onSubmit={handleSubmit}
      onDelete={handleDelete}
      isPending={createMut.isPending || updateMut.isPending}
      isDeleting={deleteMut.isPending}
      emptyLabel="Salle"
      createLabel="Ajouter une salle"
      editLabel="Modifier la salle"
      success={success}
      formError={formError}
      searchValue={search}
      onSearch={setSearch}
    />
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function UniversityManagementPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('students');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="page-title">Gestion universitaire</h2>
        <p className="page-subtitle">
          Administration complète des entités académiques
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800/50">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-white text-primary-700 shadow-sm dark:bg-slate-800 dark:text-primary-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'students' && <StudentsTab />}
      {activeTab === 'professors' && <ProfessorsTab />}
      {activeTab === 'filieres' && <FilieresTab />}
      {activeTab === 'departements' && <DepartementsTab />}
      {activeTab === 'modules' && <ModulesTab />}
      {activeTab === 'salles' && <SallesTab />}
    </div>
  );
}
