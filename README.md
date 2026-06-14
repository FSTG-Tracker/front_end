# FSTracker — Frontend

Interface web **React 19 + Vite 6 + TypeScript + Tailwind CSS 3** pour la plateforme de gestion des absences universitaires.

## Services

| Service | URL locale |
|---------|------------|
| Frontend (dev) | http://localhost:5173 |
| Backend Spring Boot | http://localhost:8086 |
| Microservice IA (Face Recognition) | http://localhost:8000 |

---

## Pages et contrôle d'accès

| Route | Page | Rôles autorisés |
|-------|------|-----------------|
| `/` | Tableau de bord | Tous |
| `/absences` | Liste des absences | Tous |
| `/timetable` | Emploi du temps | Tous |
| `/seances` | Gestion des séances | ADMIN, PROFESSEUR |
| `/attendance` | Scan présence (upload image) | ADMIN, PROFESSEUR |
| `/attendance/camera` | Scan présence (webcam temps réel) | ADMIN, PROFESSEUR |
| `/attendance/status` | Statut de présence d'une séance | ADMIN, PROFESSEUR |
| `/management` | Gestion universitaire (filières, modules, salles, étudiants, profs) | ADMIN |
| `/face-registration` | Enrôlement visages & statut du modèle IA | ADMIN |
| `/docs` | Documentation API | ADMIN |
| `/login` | Connexion | Public |

> Les professeurs ne voient et ne peuvent scanner que leurs propres séances. Les autres routes leur sont bloquées côté backend (403) et masquées côté frontend.

---

## Démarrage rapide

### Prérequis

- Node.js 20+
- Backend Spring Boot démarré (`mvn spring-boot:run` dans `backend/`)
- Microservice IA démarré (`uvicorn api:app` dans `Face-Recognition/`) pour les scans

### Installation et lancement

```bash
cd frontend
npm install
npm run dev
```

Ouvrir [http://localhost:5173](http://localhost:5173).

### Autres commandes

```bash
npm run build      # Build production (TypeScript + Vite)
npm run preview    # Prévisualiser le build production
npm run lint       # Vérifier le code avec ESLint
```

---

## Proxy API (développement)

`vite.config.ts` redirige automatiquement :

| Préfixe | Cible |
|---------|-------|
| `/api/*` | `http://localhost:8086` |
| `/face-api/*` | `http://localhost:8000` (le préfixe est retiré avant l'appel) |

Aucune variable d'environnement n'est requise en local.

---

## Comptes de test

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@uca.ma | admin1234 |
| Professeur | tazi@uca.ma | prof1234 |
| Étudiant | mohammed.elomri@etu.uca.ma | student1234 |

---

## Stack technique

| Catégorie | Librairie | Rôle |
|-----------|-----------|------|
| UI | React 19 | Rendu composants |
| Bundler | Vite 6 | Dev server + build |
| Styles | Tailwind CSS 3 | Design system utilitaire |
| Routing | React Router 7 | Navigation SPA |
| Data fetching | TanStack Query 5 | Cache serveur, mutations |
| Animations | Framer Motion 12 | Transitions de page |
| Icônes | Lucide React | Icônes SVG |
| Graphiques | Recharts | Dashboard analytics |
| Typage | TypeScript 5.6 | Types stricts (strict mode) |

---

## Structure du projet

```
frontend/
├── public/
└── src/
    ├── api/                   # Couche HTTP
    │   ├── client.ts          # fetch avec JWT + gestion erreurs (ApiError)
    │   ├── auth.ts            # Login / refresh
    │   ├── seances.ts         # CRUD séances
    │   ├── attendance.ts      # Scan IA, statuts
    │   ├── absences.ts        # Absences par séance / étudiant
    │   ├── university.ts      # Filières, modules, salles, étudiants, profs
    │   └── faceRegistration.ts# Enrôlement visages (FastAPI)
    │
    ├── hooks/                 # TanStack Query wrappers
    │   ├── useSeances.ts
    │   ├── useAttendance.ts
    │   ├── useAbsences.ts
    │   ├── useUniversity.ts
    │   ├── useFaceRegistration.ts
    │   ├── useCamera.ts       # Accès webcam (getUserMedia)
    │   └── useTheme.ts        # Dark / light mode
    │
    ├── context/
    │   └── AuthContext.tsx    # JWT stocké en localStorage/sessionStorage
    │
    ├── components/
    │   ├── Layout.tsx         # Sidebar + header + navigation par rôle
    │   ├── ProtectedRoute.tsx # Garde de route (rôles)
    │   ├── Alert.tsx          # Bandeau d'alerte réutilisable
    │   ├── StatusBadge.tsx    # Badge présent/absent/retard
    │   └── ThemeToggle.tsx    # Bouton dark/light
    │
    ├── pages/
    │   ├── LoginPage.tsx
    │   ├── DashboardPage.tsx
    │   ├── SeancesPage.tsx
    │   ├── AttendancePage.tsx         # Upload image → scan IA
    │   ├── CameraScanPage.tsx         # Scan webcam temps réel
    │   ├── AttendanceStatusPage.tsx   # Tableau présences d'une séance
    │   ├── AbsencesPage.tsx
    │   ├── TimetablePage.tsx
    │   ├── UniversityManagementPage.tsx
    │   ├── FaceRegistrationPage.tsx   # Enrôlement + statut modèle IA
    │   └── DocsPage.tsx
    │
    ├── types/
    │   └── index.ts           # Types TypeScript alignés sur les DTOs Spring Boot
    │
    ├── App.tsx                # Arbre de routes React Router
    └── main.tsx               # Point d'entrée, QueryClient, StrictMode
```

---

## Build production

```bash
npm run build
```

Le dossier `dist/` peut être :
- Servi par Nginx avec `try_files $uri /index.html` pour le routing SPA
- Copié dans `backend/src/main/resources/static/` pour être embarqué dans le JAR Spring Boot

---

## Documentation liée

- [Backend Spring Boot](../backend/README.md)
- [Microservice Face Recognition](../Face-Recognition/README.md)
