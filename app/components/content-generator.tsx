'use client'

import { useState, useTransition } from 'react'
import { generatePost, publishPost } from '@/app/actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'

interface FormData {
  metier: string
  localisation: string
  structure: string
  ton: string
  details: string
}

const defaultForm: FormData = {
  metier: '',
  localisation: '',
  structure: 'Seul(e) — artisan indépendant',
  ton: 'Professionnel et chaleureux',
  details: '',
}

export function ContentGenerator() {
  const [form, setForm] = useState<FormData>(defaultForm)
  const [step, setStep] = useState<'form' | 'result'>('form')
  const [generatedPost, setGeneratedPost] = useState('')
  const [currentAngle, setCurrentAngle] = useState('')
  const [publishStatus, setPublishStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [publishError, setPublishError] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleGenerate = () => {
    startTransition(async () => {
      const result = await generatePost(form)
      if (result.error || !result.post) {
        alert(result.error ?? 'Erreur inconnue')
        return
      }
      setGeneratedPost(result.post)
      setCurrentAngle(result.angle ?? '')
      setStep('result')
      setPublishStatus('idle')
    })
  }

  const handleRegenerate = () => {
    startTransition(async () => {
      const result = await generatePost(form)
      if (result.error || !result.post) {
        alert(result.error ?? 'Erreur inconnue')
        return
      }
      setGeneratedPost(result.post)
      setCurrentAngle(result.angle ?? '')
      setPublishStatus('idle')
    })
  }

  const handlePublish = () => {
    startTransition(async () => {
      const result = await publishPost(generatedPost)
      if (result.success) {
        setPublishStatus('success')
      } else {
        setPublishStatus('error')
        setPublishError(result.error ?? 'Erreur inconnue')
      }
    })
  }

  if (step === 'result') {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Votre post Facebook</CardTitle>
            <Badge variant="secondary">{currentAngle}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            value={generatedPost}
            onChange={(e) => setGeneratedPost(e.target.value)}
            rows={12}
            className="resize-none text-sm leading-relaxed"
          />

          {publishStatus === 'success' && (
            <p className="text-sm text-green-600 font-medium">
              ✓ Post envoyé en brouillon sur votre page Facebook.
            </p>
          )}
          {publishStatus === 'error' && (
            <p className="text-sm text-destructive">
              Erreur : {publishError}
            </p>
          )}

          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => setStep('form')} disabled={isPending}>
              ← Modifier le contexte
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleRegenerate} disabled={isPending}>
                {isPending ? 'Génération...' : 'Régénérer'}
              </Button>
              <Button
                onClick={handlePublish}
                disabled={isPending || publishStatus === 'success'}
              >
                {isPending ? 'Publication...' : 'Publier'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Générer un post Facebook</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="metier">Votre métier</Label>
            <Input
              id="metier"
              placeholder="plombier, boulanger..."
              value={form.metier}
              onChange={(e) => setForm({ ...form, metier: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="localisation">Ville / région</Label>
            <Input
              id="localisation"
              placeholder="Lyon, Paris..."
              value={form.localisation}
              onChange={(e) => setForm({ ...form, localisation: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Vous travaillez</Label>
            <Select
              value={form.structure}
              onValueChange={(v) => setForm({ ...form, structure: v ?? form.structure })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Seul(e) — artisan indépendant">
                  Seul(e) — artisan indépendant
                </SelectItem>
                <SelectItem value="Avec une équipe">Avec une équipe</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Ton du post</Label>
            <Select
              value={form.ton}
              onValueChange={(v) => setForm({ ...form, ton: v ?? form.ton })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Professionnel et chaleureux">
                  Professionnel et chaleureux
                </SelectItem>
                <SelectItem value="Décontracté et proche">Décontracté et proche</SelectItem>
                <SelectItem value="Informatif et expert">Informatif et expert</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="details">Détails du post</Label>
          <Textarea
            id="details"
            placeholder="Décrivez ce dont vous voulez parler : une réalisation, un conseil, une offre..."
            rows={4}
            value={form.details}
            onChange={(e) => setForm({ ...form, details: e.target.value })}
          />
        </div>

        <Button
          className="w-full"
          onClick={handleGenerate}
          disabled={isPending || !form.metier || !form.localisation || !form.details}
        >
          {isPending ? 'Génération en cours...' : 'Générer →'}
        </Button>
      </CardContent>
    </Card>
  )
}
