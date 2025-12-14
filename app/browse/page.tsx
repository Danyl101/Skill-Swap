import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { SkillsBrowser } from "@/components/skills-browser"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { LogOut } from "lucide-react"

export default async function BrowsePage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Check if user has completed profile setup
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const { data: userSkills } = await supabase.from("skills").select("*").eq("user_id", user.id)

  // If no profile or no skills, redirect to profile setup
  if (!profile || !userSkills || userSkills.length === 0) {
    redirect("/profile/setup")
  }

  // Fetch all active skills from other users
  const { data: skills } = await supabase
    .from("skills")
    .select(
      `
      *,
      profiles!skills_user_id_fkey (
        id,
        display_name,
        location
      )
    `,
    )
    .eq("is_active", true)
    .neq("user_id", user.id)
    .order("created_at", { ascending: false })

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
            <Link href="/profile">
              <Button variant="ghost">My Profile</Button>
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

      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold">Browse Skills</h2>
            <p className="mt-2 text-muted-foreground">Find someone to learn from and propose a skill swap</p>
          </div>

          <SkillsBrowser skills={skills || []} currentUserId={user.id} />
        </div>
      </main>
    </div>
  )
}
