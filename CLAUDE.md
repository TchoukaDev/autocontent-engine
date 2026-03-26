@AGENTS.md

# autocontent-engine — Contexte projet

## Vision
SaaS de génération automatisée de publications sur les réseaux sociaux, ciblant artisans, indépendants, TPE/PME. Objectif : gain de temps maximal, contenu fiable nécessitant le moins de modifications possible côté client.

## Stack technique
- **Frontend / Backend** : Next.js 16+ (App Router), TypeScript strict, Tailwind CSS v4
- **Auth + DB** : Supabase (v1)
- **Automatisation** : N8N (self-hosted, accessible via MCP)
- **IA** : API Infomaniak (RGPD-compliant, OpenAI-compatible). Endpoint : `https://api.infomaniak.com/2/ai/{product_id}/openai/v1/chat/completions`
- **Réseau cible v1** : Facebook (Page, posts non publiés via Graph API)

## État actuel
- Next.js scaffoldé, aucune feature implémentée
- Étape en cours : workflow N8N de bout en bout (formulaire → IA → Facebook) — **pas de code Next.js pour l'instant**

## Roadmap (ne pas implémenter avant validation v1)
- LinkedIn, Instagram (+ génération ou templates d'images)
- Interface Next.js pour le formulaire utilisateur
- Authentification multi-utilisateurs (Supabase)
- Intégration paiement (à long terme)

## Règles de travail sur ce projet
- Ne jamais coder avant d'avoir proposé une structure validée
- Questionner les choix, challenger les décisions techniques
- Toujours documenter ou mettre à jour la doc avant chaque commit
- Ne jamais changer de stratégie sans prévenir et expliquer pourquoi
- Ne pas intégrer paiement ni fonctionnalités hors périmètre v1
