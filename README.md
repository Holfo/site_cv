# CV numérique — Titouan Rigal

Site CV interactif migré vers une structure professionnelle avec **Vite**, vérifications automatiques (**Prettier**, **html-validate**, **Stylelint**, **ESLint**, contrôle structurel), tests E2E (**Playwright**) et intégration continue (**GitHub Actions**).

## Structure du projet

```text
site_cv/
├── .github/workflows/ci.yml   # Pipeline CI automatique (push & PR)
├── public/
│   └── theme-init.js          # Script anti-flash (thème & taille de texte)
├── scripts/
│   └── check-site.mjs         # Vérification HTML, IDs, ancres, JSON-LD, meta
├── src/
│   ├── main.js                # Point d'entrée Vite
│   ├── styles/
│   │   ├── main.css
│   │   ├── recruiter-summary.css
│   │   └── audit-fixes.css
│   └── scripts/
│       ├── main.js            # Logique principale interactive
│       ├── world-map.js       # Carte interactive voyages & plongées
│       └── audit-fixes.js     # Filtres compétences, modale, mention footer
├── tests/
│   └── cv.spec.js             # Tests E2E Playwright (desktop & mobile)
├── index.html                 # Structure HTML sémantique
├── package.json               # Scripts npm et dépendances
├── vite.config.js             # Configuration Vite
├── eslint.config.js           # Configuration ESLint
├── .stylelintrc.json          # Configuration Stylelint
├── .htmlvalidate.json         # Configuration html-validate
├── .prettierrc.json           # Configuration Prettier
└── playwright.config.js       # Configuration Playwright
```

## Commandes utiles

> Sur Windows PowerShell, si `npm` est bloqué par la politique d'exécution, utilisez `npm.cmd` (et `npx.cmd`).

| Commande                  | Action                                                              |
| ------------------------- | ------------------------------------------------------------------- |
| `npm run dev`             | Lance le serveur de développement Vite                              |
| `npm run build`           | Construit la version de production dans `dist/`                     |
| `npm run preview`         | Prévisualise le build de production sur le port `4173`              |
| `npm run check`           | Lance toutes les vérifications (Prettier, HTML, CSS, JS, structure) |
| `npm run fix`             | Corrige automatiquement le formatage et les erreurs simples         |
| `npm run test:e2e`        | Exécute les tests Playwright (desktop & mobile)                     |
| `npm run test:e2e:report` | Ouvre le rapport HTML Playwright                                    |
| `npm run verify`          | Pipeline complet local : `check` + `build` + `test:e2e`             |

## Premiers pas

```bash
npm install
npx playwright install chromium
npm run verify
```

## Déploiement

Le dossier généré par `npm run build` (`dist/`) est 100 % statique et autonome. Il peut être déployé directement sur **GitHub Pages**, **Netlify**, **Vercel** ou **Cloudflare Pages**.
