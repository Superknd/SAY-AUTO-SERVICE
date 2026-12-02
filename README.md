# SAY AUTO SERVICE — Site Web Officiel

Site web professionnel pour **SAY AUTO SERVICE**, spécialiste de la vente et importation automobile au Burkina Faso.

> **⚠️ DONNÉES DE DÉMONSTRATION** : Le catalogue contient des exemples à remplacer par les vrais produits. Ne pas les présenter comme des offres réelles.

---

## Technologies utilisées

| Technologie | Version | Rôle |
|---|---|---|
| React | 18.x | Framework UI |
| TypeScript | 5.x | Typage statique |
| Tailwind CSS | 3.x | Styles utilitaires |
| Vite | 5.x | Bundler + Dev server |
| React Router | 6.x | Navigation SPA |
| Lucide React | 0.x | Icônes vectorielles |
| Laravel | 12.x | API REST (dossier `backend/`) |
| MySQL | 8.x | Base de données |
| Firebase Authentication | — | Inscription et connexion des clients |
| Sanctum | 4.x | Authentification par jeton de l’administration |

---

## Architecture des dossiers

```
say-auto-service/
├── frontend/
│   ├── public/images/   ← Logos, véhicules, accessoires, actualités
│   ├── src/
│   │   ├── components/  ← Interface, panier, caisse, mise en page
│   │   ├── contexts/    ← Session Firebase
│   │   ├── data/        ← Contenus de démonstration
│   │   ├── lib/         ← Firebase et client API
│   │   ├── pages/       ← Pages du site, inscription et profil
│   │   └── styles/
│   ├── .env.example     ← Modèle de configuration publique Vite
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── app/             ← API Laravel, authentification, commandes
│   └── database/
│       ├── migrations/  ← Schéma MySQL
│       └── seeders/
├── netlify.toml
└── README.md
```

---

## Installation et démarrage du site

```bash
cd frontend

# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev

# Build de production
npm run build

# Prévisualiser le build
npm run preview
```

---

## 🔧 Gestion des produits (données locales)

Les étapes ci-dessous modifient les données de démonstration du frontend (`frontend/src/data/` et `localStorage`), pas la base MySQL. Le back-office est authentifié par l’API Laravel ; ses commandes et leur statut sont lus et modifiés en base MySQL.

### Ajouter un nouveau produit

1. **Ajouter les photos** dans `frontend/public/images/vehicles/` ou `frontend/public/images/accessories/`
   - Nommer les fichiers clairement : `toyota-rav4-2022-1.jpg`, `toyota-rav4-2022-2.jpg`
   - Formats acceptés : `.jpg`, `.jpeg`, `.png`, `.webp`

2. **Ouvrir `frontend/src/data/products.ts`** et ajouter un objet :

```typescript
{
  id: 'vehicle-XXX',           // Unique, ex: vehicle-009
  name: 'Toyota Corolla',
  category: 'Berlines',
  brand: 'Toyota',
  model: 'Corolla',
  year: 2023,
  price: 9500000,              // En FCFA
  currency: 'FCFA',
  description: 'Description du véhicule...',
  images: [
    '/images/vehicles/toyota-corolla-1.jpg',
    '/images/vehicles/toyota-corolla-2.jpg',
  ],
  tags: ['NOUVEAUTÉ', 'DISPONIBLE'],
  availability: 'available',   // available | on_order | sold | reserved
  featured: true,              // true = affiché sur la page d'accueil
  specifications: [
    { label: 'Motorisation', value: '1.8L Essence' },
    { label: 'Kilométrage', value: '20 000 km' },
  ],
  publishedAt: '2024-03-15T00:00:00Z',
}
```

3. **Publier sur GitHub** → le site se met à jour automatiquement sur Netlify.

### Supprimer un produit vendu

1. Supprimer l'objet complet dans `frontend/src/data/products.ts`
2. Vérifier `frontend/src/data/expressOffers.ts` : supprimer les offres référençant ce produit
3. Supprimer les images du dossier `frontend/public/images/`
4. Publier sur GitHub

---

## Catégories disponibles

```
'Berlines'
'SUV et 4x4'
'Pick-up'
'Véhicules utilitaires'
'Camions et poids lourds'
'Motos'
'Accessoires automobiles'
'Autres véhicules'
```

---

## 🏷️ Étiquettes commerciales

| Étiquette | Couleur | Usage |
|---|---|---|
| NOUVEAUTÉ | Bleu | Produit récemment ajouté |
| OFFRE EXPRESS | Orange | Offre spéciale du moment |
| PROMOTION | Rouge | Prix réduit |
| DISPONIBLE | Vert | Stock disponible |
| SUR COMMANDE | Violet | Import sur commande |
| VENDU | Gris | Produit vendu (masqué du catalogue actif) |
| EXCLUSIVITÉ | Noir/Or | Produit unique |
| ARRIVAGE | Cyan | Nouveau lot reçu |

Pour ajouter une étiquette : modifier `frontend/src/data/tags.ts`

---

## ⚡ Gestion des offres express

Ouvrir `frontend/src/data/expressOffers.ts` et ajouter :

```typescript
{
  id: 'offer-XXX',
  productId: 'vehicle-XXX',   // Doit exister dans products.ts
  originalPrice: 15000000,    // Prix original (optionnel, pour afficher la réduction)
  offerDescription: "Description de l'offre...",
  isActive: true,             // false = masquée sans suppression
}
```

---

## 📰 Publication d'actualités

Ouvrir `frontend/src/data/news.ts` et ajouter :

```typescript
// Article simple
{
  id: 'news-XXX',
  title: "Titre de l'actualité",
  coverImage: '/images/news/mon-image.jpg',
  description: 'Résumé court...',
  category: 'Arrivage',   // Arrivage | Promotion | Véhicule | Entreprise | Importation | Annonce
  publishedAt: '2024-03-20T00:00:00Z',
}

// Avec vidéo YouTube
{
  ...
  videoType: 'youtube',
  videoUrl: 'https://www.youtube.com/embed/VIDEO_ID',  // Utiliser /embed/ URL
}

// Avec lien externe (TikTok, Facebook, Instagram)
{
  ...
  videoType: 'tiktok',
  externalLink: 'https://www.tiktok.com/@sayautoservice/video/...',
  isExternal: true,
}
```

---

## 🌐 Configuration des réseaux sociaux

Ouvrir `frontend/src/data/socialLinks.ts` et renseigner les URL officielles :

```typescript
{
  platform: 'facebook',
  url: 'https://www.facebook.com/sayautoservice',  // ← Renseigner
  label: 'Facebook',
  isConfigured: true,  // Passer à true quand l'URL est configurée
},
```

---

## 🛒 Panier

Le panier d’accessoires utilise **localStorage** :
- Les articles du panier persistent après fermeture du navigateur
- Les voitures restent hors paiement direct ; la case « Prix négociable » dans l’administration active la discussion sur la fiche et WhatsApp
- La messagerie intégrée est enregistrée dans MySQL ; après accord sur le prix, l’administration peut envoyer un bouton de paiement dans la discussion
- Il faut être connecté avec Firebase pour accéder à la caisse et enregistrer une commande
- Les formulaires proposent Carte bancaire, Moov Money, Orange Money et Telecel Money ; les commandes sont enregistrées dans MySQL comme demandes estimatives en attente de confirmation
- Les boutons de paiement créent une demande de commande au montant convenu ; aucun paiement n’est effectué tant que les API des agrégateurs ne sont pas raccordées
- Le document généré est un bon de commande provisoire imprimable, pas une facture ni une preuve de paiement
- Ne jamais demander ni conserver sur le site un numéro de carte, CVV, PIN de portefeuille ou code OTP ; la saisie carte devra se faire sur la page sécurisée de l’agrégateur

---

## 📱 Configuration WhatsApp

Le numéro WhatsApp est configuré dans `frontend/src/data/company.ts` :

```typescript
phone: {
  whatsapp: '22676939496',  // ← Sans espaces ni '+'
}
```

---

## Backend Laravel et base MySQL

Le backend est dans `backend/`. Il expose une API JSON pour les produits, actualités et offres. Les listes publiques sont accessibles sans compte ; la création, modification et suppression sont réservées aux administrateurs.

### Prérequis et démarrage

Installer PHP 8.2+, Composer et MySQL 8+, puis :

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Sur Windows PowerShell, remplacez `cp` par `Copy-Item .env.example .env`.
Créez la base `say_auto_service` dans MySQL, puis renseignez `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` et `DB_PASSWORD` dans `backend/.env`. Configurez aussi les variables `ADMIN_NAME`, `ADMIN_EMAIL` et `ADMIN_PASSWORD` avec les informations souhaitées pour le premier compte administrateur. Ne publiez jamais ce fichier ni le mot de passe.

### Configuration Firebase des comptes clients

1. Dans Firebase Console, créez un projet, activez **Authentication → E-mail/Mot de passe** et ajoutez les domaines de test autorisés (par exemple `localhost` et le domaine de prévisualisation).
2. Copiez `frontend/.env.example` vers `frontend/.env.local`, puis renseignez `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID` et `VITE_FIREBASE_APP_ID` depuis les paramètres de l’application Web Firebase.
3. Renseignez le même `FIREBASE_PROJECT_ID` dans `backend/.env`. Le backend valide les jetons Firebase avec les certificats publics Google ; aucune clé de compte de service Firebase n’est nécessaire.
4. Configurez `VITE_API_BASE_URL` dans `frontend/.env.local` avec l’URL complète de l’API, par exemple `http://127.0.0.1:8000/api/v1`, puis redémarrez Vite.

La clé API Firebase de l’application Web identifie le projet, ce n’est pas une clé de compte de service. Ne placez aucune clé privée ni secret serveur dans les variables `VITE_*`.

#### Compte de test local sans projet Firebase réel

L’émulateur Auth permet de tester l’inscription, la connexion et les routes client sans toucher à Firebase de production :

1. Depuis la racine du projet, copiez la configuration avec `Copy-Item frontend\.env.emulator.example frontend\.env.local`.
2. Dans un terminal, depuis `frontend/`, lancez `npm run auth:emulator` (Java et une connexion Internet sont nécessaires au premier démarrage). À l’arrêt normal de l’émulateur (`Ctrl+C`), les comptes sont exportés dans `.firebase-auth-data/`.
3. Dans un second terminal, depuis la racine du projet, exécutez `.\scripts\create-demo-customer.ps1`. Ce script prépare toujours le même client de test.
4. Dans un terminal backend PowerShell, depuis `backend/`, exécutez `$env:FIREBASE_PROJECT_ID='demo-say-auto'` et `$env:FIREBASE_AUTH_EMULATOR_HOST='127.0.0.1:9099'`, puis lancez `php artisan migrate` et `php artisan serve`. La base MySQL doit déjà être configurée dans `backend/.env`.
5. Dans un autre terminal, depuis `frontend/`, lancez `npm run dev`, puis connectez-vous avec les identifiants affichés par le script de création du client.

Le compte `client.test@example.com` créé par ce script et son mot de passe fixe sont réservés à l’émulateur local. Celui-ci importe les comptes sauvegardés au démarrage et les exporte à son arrêt normal. Le backend refuse l’émulateur hors des environnements `local` et `testing` et n’autorise qu’une adresse loopback sur le port 9099. Ne réutilisez jamais ces identifiants sur un vrai projet Firebase.

Pour les tests du back-office, configurez ces valeurs dans le `backend/.env` local :

```dotenv
TEST_ADMIN_NAME="Admin de test SAY AUTO"
TEST_ADMIN_EMAIL=admin.test@example.com
TEST_ADMIN_PASSWORD=SasAdminLocalTest-2026!
```

Puis, depuis `backend/`, lancez `php artisan db:seed --class=TestAdminUserSeeder`. Ce seeder refuse les environnements autres que `local` et les bases MySQL hors de la machine locale. Ce compte est distinct de l’administrateur réel configuré par `ADMIN_EMAIL` et `ADMIN_PASSWORD`.

```bash
php artisan migrate --seed
php artisan serve
```

L’API est alors disponible à `http://127.0.0.1:8000/api/v1`. Les migrations MySQL sont dans `backend/database/migrations/`. La commande de seed crée uniquement le compte administrateur configuré ; elle ne charge pas les produits de démonstration du frontend.

Le back-office est disponible sur `http://127.0.0.1:3000/admin`. Connectez-vous avec les valeurs définies par `ADMIN_EMAIL` et `ADMIN_PASSWORD` avant de lancer `php artisan db:seed --class=AdminUserSeeder`.
Dans **Paramètres > Facturation**, l’administration peut enregistrer les conditions de vente et une ou plusieurs taxes (libellé et taux en pourcentage). La TVA à 18 % est proposée par défaut. Ces réglages sont conservés dans MySQL et appliqués aux factures suivantes. Le tampon est facultatif : vous pourrez importer ultérieurement un fichier PNG ou JPEG de 2 Mo maximum, qui apparaîtra sur les factures.
Dans **Factures**, les commandes enregistrées peuvent être prévisualisées ou téléchargées directement au format PDF. Les commandes encore à confirmer produisent une facture pro forma et les commandes annulées ne peuvent pas être facturées. Les prix de commande étant estimatifs, vérifiez-les avant émission définitive.

### Authentification

- Les clients créent leur compte et se connectent sur `/inscription` et `/connexion` via Firebase Authentication.
- Le frontend envoie le jeton ID Firebase comme `Authorization: Bearer <id-token>` aux routes client protégées : `GET|PUT /api/v1/profile` et `GET|POST /api/v1/orders`.
- Le profil et les commandes des clients sont enregistrés dans MySQL ; un client ne peut consulter que ses commandes. Les commandes commencent au statut `pending_review`.
- `POST /api/v1/auth/login` avec `{ "email": "...", "password": "..." }` demeure réservé aux administrateurs et retourne un jeton Sanctum.
- Envoyez ensuite le jeton Sanctum comme `Authorization: Bearer <jeton>` pour les routes `/api/v1/admin/*`.
- `GET /api/v1/admin/auth/me` retourne le compte connecté ; `POST /api/v1/admin/auth/logout` révoque le jeton courant.
- Les comptes clients Firebase et les comptes administrateurs Laravel sont deux mécanismes séparés. Créez et gérez les comptes administrateurs côté serveur ; les mots de passe sont hachés avec Laravel.
- Les jetons expirent après 8 heures. Limitez leur durée de conservation côté client, utilisez HTTPS en production et ne les stockez jamais dans le code ou dans le dépôt. La limite de connexion est de cinq tentatives par minute.
- Pour changer le mot de passe administrateur, modifiez `ADMIN_PASSWORD` dans l’environnement serveur puis relancez `php artisan db:seed --class=AdminUserSeeder`.

Routes publiques : `GET /products`, `GET /products/{id}`, `GET /news`, `GET /news/{id}` et `GET /offers`.
Routes d’administration : `GET|POST|PUT|PATCH|DELETE /admin/products`, `/admin/news` et `/admin/offers` (ajoutez l’identifiant pour `GET`, `PUT`, `PATCH` et `DELETE`), ainsi que `GET /admin/orders`, `PATCH /admin/orders/{id}`, `GET|PUT /admin/invoice-settings`, `POST /admin/invoice-settings/stamp` et `DELETE /admin/invoice-settings/stamp`.

Pour autoriser le site React hébergé ailleurs, définissez `FRONTEND_URL` dans `backend/.env` sur son origine exacte (par exemple `https://votre-site.netlify.app`).

## 🚀 Déploiement Netlify

Le fichier `netlify.toml` est préconfiguré. Pour déployer :

1. Pousser le code sur GitHub
2. Connecter le dépôt à Netlify
3. Netlify détecte automatiquement la configuration
4. Chaque push sur `main` déclenche un build automatique

La configuration `netlify.toml` utilise `frontend/` comme répertoire de base.

Variables de build :
- **Base directory** : `frontend`
- **Build command** : `npm run build`
- **Publish directory** : `dist` (dans `frontend/`)
- **Les redirections SPA** sont configurées dans `netlify.toml`
- **Le backend Laravel/MySQL** doit être hébergé séparément sur un serveur compatible PHP et MySQL

---

## ⚠️ Règles à respecter lors des modifications

1. Ne jamais modifier les numéros de téléphone sans instruction explicite
2. Ne jamais inventer des produits ou des prix
3. Ne jamais présenter les données de démonstration comme des offres réelles
4. Toujours tester `npm run build` avant de publier
5. Préserver l'identité visuelle de SAY AUTO SERVICE
6. Ne pas installer de dépendances non demandées
7. Maintenir la compatibilité du frontend avec Netlify ; héberger le backend séparément

---

## 📋 INSTRUCTIONS AUX FUTURS AGENTS IA

### Règles absolues

- **Toujours préserver l'identité visuelle** de SAY AUTO SERVICE (couleurs, polices, logo)
- **Ne jamais modifier les numéros de téléphone** sans instruction explicite du propriétaire
- Le catalogue de démonstration reste consultable sans connexion, mais le profil et l’enregistrement des commandes nécessitent Firebase et l’API Laravel/MySQL
- **Ne pas installer de dépendances inutiles** : chaque ajout doit être justifié
- **Garder le frontend déployable sur Netlify** ; l’API Laravel/MySQL et Firebase restent des services séparés
- **Respecter l'architecture existante** : lire README avant toute modification
- **Réutiliser les composants existants** avant d'en créer de nouveaux
- **Ne pas supprimer des fonctionnalités** lors d'une amélioration
- **Toujours vérifier `npm run build`** avant de proposer une modification
- **Ne jamais inventer** des produits, des prix ou des informations commerciales

### Fichiers critiques — ne pas supprimer

```
frontend/src/data/company.ts      ← Contacts officiels (numéros de téléphone)
frontend/src/data/products.ts     ← Catalogue produits
frontend/src/types/index.ts       ← Types TypeScript stricts
frontend/src/hooks/useCart.ts     ← Panier localStorage
netlify.toml             ← Configuration déploiement
tailwind.config.js       ← Palette couleurs de la marque
```

### Ajout de nouvelles fonctionnalités

1. Lire `frontend/src/types/index.ts` pour comprendre les types existants
2. Vérifier si la fonctionnalité utilise les données locales ou l’API Laravel
3. Réutiliser les composants de `frontend/src/components/ui/`
4. Mettre à jour ce README.md si l'architecture change

### Gestion des images

- **Toujours utiliser des chemins** depuis `frontend/public/`
- **Le composant `ImageWithFallback`** gère automatiquement les images manquantes
- **Nommer les fichiers clairement** : `marque-modele-annee-numero.jpg`
- **Optimiser les images** avant ajout : max 800 Ko par image recommandé

---

## Contacts SAY AUTO SERVICE

- 📞 Principal : +226 76 93 94 96
- 📞 Secondaire : +226 70 34 69 45
- 📞 Tertiaire : +226 78 05 44 41
- 💬 WhatsApp : wa.me/22676939496
- 📍 Burkina Faso

---

*Développé pour SAY AUTO SERVICE — Burkina Faso*
