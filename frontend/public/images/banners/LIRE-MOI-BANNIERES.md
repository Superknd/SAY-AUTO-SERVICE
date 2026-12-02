# Guide des bannières — SAY AUTO SERVICE

## Où placer vos bannières

Toutes les bannières se mettent dans :
```
public/images/banners/
```

## Bannières utilisées par le site

| Fichier | Section | Dimensions recommandées |
|---|---|---|
| `hero-banner.jpg` | Grande section d'accueil (tout en haut) | 1920 × 1080 px minimum |
| `banner-mid.jpg` | Section "À propos" (milieu de page) | 1920 × 600 px |
| `og-image.jpg` | Miniature réseaux sociaux (partage de lien) | 1200 × 630 px |

## Comment ça fonctionne

- Si le fichier image **est présent** → la bannière s'affiche avec un léger overlay bleu pour la lisibilité du texte.
- Si le fichier image **est absent** → le fond dégradé bleu de SAY AUTO SERVICE s'affiche automatiquement. Aucune erreur visible.

## Formats acceptés

`.jpg` · `.jpeg` · `.png` · `.webp`

> **Conseil** : Utilisez des images `.jpg` optimisées (moins de 500 Ko) pour un chargement rapide, notamment sur mobile.

## Procédure pour ajouter une bannière

1. Préparer l'image (redimensionner, optimiser avec [squoosh.app](https://squoosh.app))
2. La renommer exactement comme indiqué dans le tableau ci-dessus
3. La copier dans `public/images/banners/`
4. Publier sur GitHub → Netlify met à jour le site automatiquement
