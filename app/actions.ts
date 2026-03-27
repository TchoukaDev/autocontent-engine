'use server'

const ANGLES = [
  { name: 'Réalisation', instruction: 'Valoriser un chantier ou projet terminé. Montrer le travail effectué, avant/après si possible. Souligner la fierté du travail bien fait.' },
  { name: 'Conseil pratique', instruction: "Partager une astuce professionnelle utile ou une erreur fréquente à éviter. Montrer l'expertise sans être condescendant." },
  { name: 'Coulisses', instruction: "Montrer le quotidien du métier, l'humain et la passion derrière le travail. Une journée type, un outil, une anecdote." },
  { name: 'Question / Engagement', instruction: 'Interpeller la communauté avec une question pertinente et engageante. Inviter les gens à réagir et partager leur avis.' },
  { name: 'Promo / Offre', instruction: "Mettre en avant un service spécifique, une disponibilité ou une offre saisonnière. Rester naturel, pas de jargon commercial." },
  { name: 'Témoignage', instruction: 'Remercier un client ou évoquer un retour positif reçu récemment. Transmettre la gratitude et la satisfaction du client.' },
]

export interface GenerateInput {
  metier: string
  localisation: string
  structure: string
  ton: string
  details: string
}

export interface GenerateResult {
  post?: string
  angle?: string
  error?: string
}

export async function generatePost(data: GenerateInput): Promise<GenerateResult> {
  const weekIndex = Math.floor(Date.now() / (7 * 24 * 3600 * 1000)) % 6
  const angle = ANGLES[weekIndex]

  const isSolo = data.structure.startsWith('Seul')
  const pronounNote = isSolo
    ? "IMPORTANT sur les pronoms : cet artisan travaille seul. Utilise exclusivement la première personne du singulier (je, j'ai, mon, ma, mes). N'utilise jamais 'nous', 'notre équipe', 'nos services'."
    : "IMPORTANT sur les pronoms : utilise 'nous', 'notre équipe', 'nos services' pour parler de l'activité."

  const systemPrompt = `Tu es un assistant spécialisé dans la communication pour les artisans et petits entrepreneurs.
Tu rédiges des publications Facebook pour un(e) ${data.metier} basé(e) à ${data.localisation}.
Ton : ${data.ton}
Angle de cette publication : ${angle.name} — ${angle.instruction}

${pronounNote}

Règles strictes :
- Longueur : 150 à 250 mots
- Langage naturel, pas de jargon marketing
- 3 à 5 hashtags pertinents en fin de texte (#métier #ville #sujet)
- Maximum 2-3 émojis si vraiment pertinents
- Terminer par un call-to-action simple et naturel
- Rédige en français
- Texte brut uniquement, aucun markdown`

  try {
    const response = await fetch(
      `https://api.infomaniak.com/2/ai/${process.env.INFOMANIAK_PRODUCT_ID}/openai/v1/chat/completions`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.INFOMANIAK_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'mistral3',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: data.details },
          ],
          max_tokens: 600,
        }),
      }
    )

    if (!response.ok) {
      return { error: `Erreur API IA : ${response.status}` }
    }

    const json = await response.json()
    return {
      post: json.choices[0].message.content,
      angle: angle.name,
    }
  } catch {
    return { error: 'Impossible de contacter le service IA.' }
  }
}

export interface PublishResult {
  success: boolean
  postId?: string
  error?: string
}

export async function publishPost(text: string): Promise<PublishResult> {
  if (!process.env.FACEBOOK_PAGE_TOKEN || !process.env.FACEBOOK_PAGE_ID) {
    return { success: false, error: 'Facebook non configuré (variables manquantes).' }
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/v19.0/${process.env.FACEBOOK_PAGE_ID}/feed`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          access_token: process.env.FACEBOOK_PAGE_TOKEN,
          published: true,
        }),
      }
    )

    const json = await response.json()

    if (!response.ok || json.error) {
      return { success: false, error: json.error?.message || 'Erreur Facebook.' }
    }

    return { success: true, postId: json.id }
  } catch {
    return { success: false, error: 'Impossible de contacter Facebook.' }
  }
}
