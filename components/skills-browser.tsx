"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { MapPin, Clock, Search } from "lucide-react"
import Link from "next/link"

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
  profiles: Profile
}

interface SkillsBrowserProps {
  skills: Skill[]
  currentUserId: string
}

const CATEGORIES = [
  "All",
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

export function SkillsBrowser({ skills, currentUserId }: SkillsBrowserProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")

  const filteredSkills = useMemo(() => {
    return skills.filter((skill) => {
      const matchesSearch =
        skill.skill_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        skill.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        skill.profiles.display_name.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesCategory = selectedCategory === "All" || skill.category === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [skills, searchTerm, selectedCategory])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search skills or people..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredSkills.length === 0 ? (
        <Card>
          <CardContent className="flex min-h-[200px] items-center justify-center">
            <p className="text-muted-foreground">No skills found. Try adjusting your filters.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSkills.map((skill) => (
            <Card key={skill.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-xl">{skill.skill_name}</CardTitle>
                  <Badge variant="secondary">{skill.category}</Badge>
                </div>
                <CardDescription className="font-medium text-foreground">{skill.profiles.display_name}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground">{skill.description}</p>
                <div className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
                  {skill.profiles.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>{skill.profiles.location}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{skill.time_commitment} per session</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Link href={`/swap/request?skillId=${skill.id}&userId=${skill.user_id}`} className="w-full">
                  <Button className="w-full">Propose swap</Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
