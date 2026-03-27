# Configuration Facebook

## Prérequis

- Un compte Facebook avec accès développeur
- Une **Page Facebook** dont tu es administrateur (pas un profil personnel)
- Une app Facebook Developer créée sur [developers.facebook.com](https://developers.facebook.com)

## Variables d'environnement nécessaires

```env
FACEBOOK_PAGE_ID=<id de ta page>
FACEBOOK_PAGE_TOKEN=<page access token permanent>
```

---

## Obtenir un Page Access Token permanent

Le Page Access Token obtenu via cette procédure **n'expire jamais** (sauf révocation manuelle ou changement de mot de passe Facebook).

### Étape 1 — Créer l'app Facebook Developer

1. Aller sur [developers.facebook.com/apps](https://developers.facebook.com/apps)
2. Créer une nouvelle app → type **"None"**
3. Dans **Settings > Basic** : noter l'**App ID** et l'**App Secret**

### Étape 2 — Générer un token court (short-lived user token)

1. Aller sur [developers.facebook.com/tools/explorer](https://developers.facebook.com/tools/explorer)
2. Sélectionner l'app dans le dropdown en haut à droite
3. Cliquer **"Add a Permission"** et cocher :
   - `pages_manage_posts`
   - `pages_show_list`
4. Cliquer **"Generate Access Token"** → accepter les permissions
5. Copier le token généré

### Étape 3 — Échanger contre un token long-lived (60 jours)

```bash
curl "https://graph.facebook.com/v19.0/oauth/access_token
  ?grant_type=fb_exchange_token
  &client_id={APP_ID}
  &client_secret={APP_SECRET}
  &fb_exchange_token={SHORT_LIVED_TOKEN}"
```

Copier le `access_token` de la réponse.

### Étape 4 — Obtenir le Page Access Token permanent

```bash
curl "https://graph.facebook.com/v19.0/{PAGE_ID}
  ?fields=access_token,name
  &access_token={LONG_LIVED_USER_TOKEN}"
```

Le `access_token` retourné est le **Page Access Token permanent** — le copier dans `.env.local`.

### Trouver son Page ID

Dans le Graph API Explorer, appeler `/me/accounts` après avoir généré le token (étape 2). L'`id` de ta page s'affiche dans la liste.

---

## Configuration actuelle (prototype v1)

| Variable | Valeur |
|----------|--------|
| `FACEBOOK_PAGE_ID` | `1107006875821460` |
| `FACEBOOK_PAGE_TOKEN` | Voir `.env.local` (ne pas committer) |
| Page | Romain Wirth Développeur Web et automatisation |
| App ID | `932537189373299` |
| Publication | `published: true` (visible directement sur la page) |

---

## Renouveler le token si nécessaire

Le Page Access Token ne devrait pas expirer. Si toutefois l'API Facebook retourne une erreur `190` (token invalid), reprendre depuis l'**étape 2**.

---

## Évolution prévue (v2+)

Actuellement le token est stocké en variable d'environnement (usage personnel uniquement).

Pour un SaaS multi-utilisateurs, il faudra implémenter un **flux OAuth** dans Next.js :
- Bouton "Connecter ma page Facebook" → redirect OAuth Meta
- Callback stockant le token par utilisateur dans Supabase
- Renouvellement automatique via `fb_exchange_token`
