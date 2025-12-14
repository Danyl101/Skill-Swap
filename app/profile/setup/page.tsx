import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ProfileSetupForm } from "@/components/profile-setup-form"

export default async function ProfileSetupPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const { data: existingSkills } = await supabase.from("skills").select("*").eq("user_id", user.id)

  const { data: existingWants } = await supabase.from("wants").select("*").eq("user_id", user.id)

  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center px-4">
          <h1 className="text-xl font-semibold">SkillSwap</h1>
        </div>
      </header>

      <main className="flex-1 bg-muted/50 py-12">
        <div className="container mx-auto max-w-3xl px-4">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold">Set up your profile</h2>
            <p className="mt-2 text-muted-foreground">Tell us about your skills and what you want to learn</p>
          </div>

          <ProfileSetupForm
            userId={user.id}
            profile={profile}
            existingSkills={existingSkills || []}
            existingWants={existingWants || []}
          />
        </div>
      </main>
    </div>
  )
}
