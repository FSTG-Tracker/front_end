import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Brain, Shield, Users } from 'lucide-react';
import { ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remember, setRemember] = useState(true);

  if (isAuthenticated) return <Navigate to="/" replace />;

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password, remember);
      navigate('/');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.details.join(' ') || err.message);
      } else {
        setError('Impossible de se connecter au serveur');
      }
    } finally {
      setLoading(false);
    }
  }

  const features = [
    {
      icon: <Brain className="h-5 w-5 text-primary-300" />,
      title: 'Reconnaissance faciale IA',
      desc: 'Présence automatique via InsightFace',
    },
    {
      icon: <Shield className="h-5 w-5 text-primary-300" />,
      title: 'Sécurité JWT',
      desc: 'Authentification stateless sécurisée',
    },
    {
      icon: <Users className="h-5 w-5 text-primary-300" />,
      title: 'Multi-rôles',
      desc: 'Admin, Professeur, Étudiant',
    },
  ];

  const testAccounts = [
    { role: 'Admin', email: 'admin@uca.ma', password: 'admin1234' },
    { role: 'Professeur', email: 'tazi@uca.ma', password: 'prof1234' },
    { role: 'Étudiant', email: 'mohammed.elomri@etu.uca.ma', password: 'student1234' },
  ];

  return (
    <div className="flex min-h-screen">
      {/* Left panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 p-12 text-white lg:flex lg:w-5/12">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute -bottom-16 -right-16 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-uca-500/20 blur-3xl" />
        </div>

        <div className="relative">
          <div className="flex items-center gap-4">
            <img
              src="/logo.jpeg"
              alt="FSTracker"
              className="h-14 w-14 rounded-xl bg-white object-contain p-1 shadow-lg"
            />
            <div>
              <p className="text-xl font-bold">FSTracker</p>
              <p className="text-xs text-primary-200">Université Cadi Ayyad</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-primary-200">
            Plateforme universitaire de gestion des présences
          </p>
        </div>

        <div className="relative space-y-6">
          <h2 className="text-3xl font-bold leading-tight">
            Gérez les absences
            <br />
            <span className="text-primary-300">intelligemment.</span>
          </h2>
          <div className="space-y-4">
            {features.map((f, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  {f.icon}
                </div>
                <div>
                  <p className="text-sm font-semibold">{f.title}</p>
                  <p className="text-xs text-primary-300">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-primary-300">
            Comptes de test
          </p>
          <div className="space-y-2">
            {testAccounts.map((a) => (
              <button
                key={a.role}
                type="button"
                onClick={() => {
                  setEmail(a.email);
                  setPassword(a.password);
                }}
                className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-left text-sm backdrop-blur-sm transition hover:bg-white/10"
              >
                <span className="font-medium">{a.role}</span>
                <span className="font-mono text-xs text-primary-300">{a.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex flex-1 items-center justify-center bg-slate-50 p-6 dark:bg-slate-900">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <img
              src="/logo.jpeg"
              alt="FSTracker"
              className="h-10 w-10 rounded-xl bg-white object-contain p-0.5 shadow"
            />
            <div>
              <p className="text-base font-bold text-primary-700 dark:text-primary-300">FSTracker</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Université Cadi Ayyad</p>
            </div>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Connexion
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Accédez à votre espace FSTracker
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="label">
                Adresse email
              </label>
              <input
                id="email"
                type="email"
                className="input"
                placeholder="vous@uca.ma"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label htmlFor="password" className="label">
                Mot de passe
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="remember"
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <label
                htmlFor="remember"
                className="text-sm text-slate-600 dark:text-slate-400"
              >
                Se souvenir de moi
              </label>
            </div>

            <button
              type="submit"
              className="btn-primary w-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Connexion…
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Se connecter
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400 dark:text-slate-500">
            FSTracker — Université Cadi Ayyad
          </p>
        </div>
      </div>
    </div>
  );
}
