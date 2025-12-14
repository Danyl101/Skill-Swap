"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Badge } from "@/components/ui/badge"
import { MapPin, Clock, ArrowRightLeft } from "lucide-react"

interface Profile {
  id: string
  display_name: string
  location: string | null
}

interface Skill {
  id: string
  user_id: string
  skill_name: string
  category: string
  description: string
  time_commitment: string
  profiles?: Profile
}

interface SwapRequestFormProps {
  requesterId: string
  recipientId: string
  recipientSkill: Skill
  userSkills: Skill[]
}

export function SwapRequestForm({ requesterId, recipientId, recipientSkill, userSkills }: SwapRequestFormProps) {
  const router = useRouter()
  const [selectedSkillId, setSelectedSkillId] = useState(userSkills[0]?.id || "")
  const [message, setMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const supabase = createClient()

    try {
      const { error: insertError } = await supabase.from("swap_requests").insert({
        requester_id: requesterId,
        recipient_id: recipientId,
        requester_skill_id: selectedSkillId,
        recipient_skill_id: recipientSkill.id,
        status: "pending",
        message: message || null,
      })

      if (insertError) throw insertError

      router.push("/requests?tab=sent")
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>They teach</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border p-4">
            <div className="mb-2 flex items-start justify-between">
              <h4 className="font-semibold">{recipientSkill.skill_name}</h4>
              <Badge variant="secondary">{recipientSkill.category}</Badge>
            </div>
            <p className="mb-3 text-sm text-muted-foreground">{recipientSkill.description}</p>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="font-medium">{recipientSkill.profiles?.display_name}</span>
              </div>
              {recipientSkill.profiles?.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>{recipientSkill.profiles.location}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{recipientSkill.time_commitment} per session</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <ArrowRightLeft className="h-5 w-5 text-primary" />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>I teach</CardTitle>
          <CardDescription>Select the skill you want to offer in exchange</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup value={selectedSkillId} onValueChange={setSelectedSkillId}>
            <div className="space-y-3">
              {userSkills.map((skill) => (
                <div key={skill.id} className="flex items-start space-x-3 rounded-lg border p-4">
                  <RadioGroupItem value={skill.id} id={skill.id} className="mt-1" />
                  <Label htmlFor={skill.id} className="flex-1 cursor-pointer">
                    <div className="mb-1 flex items-start justify-between">
                      <span className="font-semibold">{skill.skill_name}</span>
                      <Badge variant="secondary">{skill.category}</Badge>
                    </div>
                    <p className="mb-2 text-sm text-muted-foreground">{skill.description}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{skill.time_commitment} per session</span>
                    </div>
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Message (optional)</CardTitle>
          <CardDescription>Introduce yourself and explain why you want to swap</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Hi! I'd love to learn from you..."
            rows={4}
          />
        </CardContent>
      </Card>

      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-sm text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading} size="lg">
          {isLoading ? "Sending..." : "Send swap request"}
        </Button>
      </div>
    </form>
  )
}
