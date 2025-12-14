"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X, Plus } from "lucide-react"

interface Profile {
  id: string
  display_name: string
  bio: string | null
  location: string | null
}

interface Skill {
  id?: string
  skill_name: string
  category: string
  description: string
  time_commitment: string
}

interface Want {
  id?: string
  skill_name: string
  category: string
  description: string
}

interface ProfileSetupFormProps {
  userId: string
  profile: Profile | null
  existingSkills: Skill[]
  existingWants: Want[]
}

const CATEGORIES = [
  "Programming",
  "Design",
  "Music",
  "Language",
  "Cooking",
  "Writing",
  "Photography",
  "Fitness",
  "Business",
  "Crafts",
  "Other",
]

const TIME_COMMITMENTS = ["30 minutes", "1 hour", "1.5 hours", "2 hours", "3+ hours"]

export function ProfileSetupForm({ userId, profile, existingSkills, existingWants }: ProfileSetupFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Profile fields
  const [displayName, setDisplayName] = useState(profile?.display_name || "")
  const [bio, setBio] = useState(profile?.bio || "")
  const [location, setLocation] = useState(profile?.location || "")

  // Skills
  const [skills, setSkills] = useState<Skill[]>(
    existingSkills.length > 0
      ? existingSkills
      : [{ skill_name: "", category: "Programming", description: "", time_commitment: "1 hour" }],
  )

  // Wants
  const [wants, setWants] = useState<Want[]>(
    existingWants.length > 0 ? existingWants : [{ skill_name: "", category: "Programming", description: "" }],
  )

  const addSkill = () => {
    setSkills([...skills, { skill_name: "", category: "Programming", description: "", time_commitment: "1 hour" }])
  }

  const removeSkill = (index: number) => {
    if (skills.length > 1) {
      setSkills(skills.filter((_, i) => i !== index))
    }
  }

  const updateSkill = (index: number, field: keyof Skill, value: string) => {
    const updated = [...skills]
    updated[index] = { ...updated[index], [field]: value }
    setSkills(updated)
  }

  const addWant = () => {
    setWants([...wants, { skill_name: "", category: "Programming", description: "" }])
  }

  const removeWant = (index: number) => {
    if (wants.length > 1) {
      setWants(wants.filter((_, i) => i !== index))
    }
  }

  const updateWant = (index: number, field: keyof Want, value: string) => {
    const updated = [...wants]
    updated[index] = { ...updated[index], [field]: value }
    setWants(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const supabase = createClient()

    try {
      // Update profile
      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          display_name: displayName,
          bio: bio || null,
          location: location || null,
        })
        .eq("id", userId)

      if (profileError) throw profileError

      // Delete existing skills and wants to replace with new ones
      await supabase.from("skills").delete().eq("user_id", userId)
      await supabase.from("wants").delete().eq("user_id", userId)

      // Insert skills
      const validSkills = skills.filter((s) => s.skill_name.trim() && s.description.trim())
      if (validSkills.length === 0) {
        throw new Error("Please add at least one skill")
      }

      const { error: skillsError } = await supabase.from("skills").insert(
        validSkills.map((skill) => ({
          user_id: userId,
          skill_name: skill.skill_name,
          category: skill.category,
          description: skill.description,
          time_commitment: skill.time_commitment,
          is_active: true,
        })),
      )

      if (skillsError) throw skillsError

      // Insert wants
      const validWants = wants.filter((w) => w.skill_name.trim())
      if (validWants.length > 0) {
        const { error: wantsError } = await supabase.from("wants").insert(
          validWants.map((want) => ({
            user_id: userId,
            skill_name: want.skill_name,
            category: want.category,
            description: want.description || null,
          })),
        )

        if (wantsError) throw wantsError
      }

      router.push("/browse")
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
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>Tell us a bit about yourself</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="display-name">Display Name</Label>
            <Input
              id="display-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              placeholder="Your name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell people about yourself (optional)"
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, Country (optional)"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skills I can teach</CardTitle>
          <CardDescription>What skills can you share with others?</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {skills.map((skill, index) => (
            <div key={index} className="space-y-4 rounded-lg border p-4">
              <div className="flex items-start justify-between">
                <h4 className="font-medium">Skill {index + 1}</h4>
                {skills.length > 1 && (
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeSkill(index)}>
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Skill Name</Label>
                  <Input
                    value={skill.skill_name}
                    onChange={(e) => updateSkill(index, "skill_name", e.target.value)}
                    placeholder="e.g., Guitar lessons"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={skill.category} onValueChange={(value) => updateSkill(index, "category", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Time per session</Label>
                <Select
                  value={skill.time_commitment}
                  onValueChange={(value) => updateSkill(index, "time_commitment", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_COMMITMENTS.map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={skill.description}
                  onChange={(e) => updateSkill(index, "description", e.target.value)}
                  placeholder="What will you teach? What level is this for?"
                  rows={3}
                  required
                />
              </div>
            </div>
          ))}

          <Button type="button" variant="outline" onClick={addSkill} className="w-full bg-transparent">
            <Plus className="mr-2 h-4 w-4" />
            Add another skill
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skills I want to learn</CardTitle>
          <CardDescription>What are you interested in learning?</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {wants.map((want, index) => (
            <div key={index} className="space-y-4 rounded-lg border p-4">
              <div className="flex items-start justify-between">
                <h4 className="font-medium">Want {index + 1}</h4>
                {wants.length > 1 && (
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeWant(index)}>
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Skill Name</Label>
                  <Input
                    value={want.skill_name}
                    onChange={(e) => updateWant(index, "skill_name", e.target.value)}
                    placeholder="e.g., Spanish conversation"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={want.category} onValueChange={(value) => updateWant(index, "category", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Description (optional)</Label>
                <Textarea
                  value={want.description}
                  onChange={(e) => updateWant(index, "description", e.target.value)}
                  placeholder="Any specific focus or level?"
                  rows={2}
                />
              </div>
            </div>
          ))}

          <Button type="button" variant="outline" onClick={addWant} className="w-full bg-transparent">
            <Plus className="mr-2 h-4 w-4" />
            Add another want
          </Button>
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
        <Button type="submit" disabled={isLoading} size="lg">
          {isLoading ? "Saving..." : "Complete setup"}
        </Button>
      </div>
    </form>
  )
}
