import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { MapPin, Clock, Edit, LogOut } from "lucide-react"

export default async function ProfilePage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const { data: skills } = await supabase.from("skills").select("*").eq("user_id", user.id).order("created_at")

  const { data: wants } = await supabase.from("wants").select("*").eq("user_id", user.id).order("created_at")

  const handleSignOut = async () => {
    "use server"
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect("/auth/login")
  }

  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-semibold">SkillSwap</h1>
          <div className="flex items-center gap-4">
            <Link href="/browse">
              <Button variant="ghost">Browse Skills</Button>
            </Link>
            <Link href="/requests">
              <Button variant="ghost">Requests</Button>
            </Link>
            <form action={handleSignOut}>
              <Button variant="ghost" size="icon">
                <LogOut className="h-4 w-4" />
                <span className="sr-only">Sign out</span>
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-muted/50 py-8">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-3xl font-bold">My Profile</h2>
            <Link href="/profile/setup">
              <Button variant="outline" className="gap-2 bg-transparent">
                <Edit className="h-4 w-4" />
                Edit profile
              </Button>
            </Link>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{profile?.display_name || "User"}</CardTitle>
              {profile?.location && (
                <CardDescription className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {profile.location}
                </CardDescription>
              )}
            </CardHeader>
            {profile?.bio && (
              <CardContent>
                <p className="text-sm text-muted-foreground">{profile.bio}</p>
              </CardContent>
            )}
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Skills I teach</CardTitle>
                <CardDescription>
                  {skills?.length || 0} {skills?.length === 1 ? "skill" : "skills"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {skills && skills.length > 0 ? (
                  <div className="space-y-4">
                    {skills.map((skill) => (
                      <div key={skill.id} className="rounded-lg border p-4">
                        <div className="mb-2 flex items-start justify-between">
                          <h4 className="font-semibold">{skill.skill_name}</h4>
                          <Badge variant="secondary">{skill.category}</Badge>
                        </div>
                        <p className="mb-3 text-sm text-muted-foreground">{skill.description}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span>{skill.time_commitment} per session</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No skills added yet</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Skills I want to learn</CardTitle>
                <CardDescription>
                  {wants?.length || 0} {wants?.length === 1 ? "skill" : "skills"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {wants && wants.length > 0 ? (
                  <div className="space-y-4">
                    {wants.map((want) => (
                      <div key={want.id} className="rounded-lg border p-4">
                        <div className="mb-2 flex items-start justify-between">
                          <h4 className="font-semibold">{want.skill_name}</h4>
                          <Badge variant="secondary">{want.category}</Badge>
                        </div>
                        {want.description && <p className="text-sm text-muted-foreground">{want.description}</p>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No wants added yet</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
