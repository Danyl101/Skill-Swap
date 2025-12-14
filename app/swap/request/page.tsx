import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { SwapRequestForm } from "@/components/swap-request-form"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default async function SwapRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ skillId?: string; userId?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  if (!params.skillId || !params.userId) {
    redirect("/browse")
  }

  // Get the skill they want to learn
  const { data: recipientSkill } = await supabase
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
    .eq("id", params.skillId)
    .single()

  if (!recipientSkill || recipientSkill.user_id === user.id) {
    redirect("/browse")
  }

  // Get user's own skills to offer
  const { data: userSkills } = await supabase.from("skills").select("*").eq("user_id", user.id).eq("is_active", true)

  if (!userSkills || userSkills.length === 0) {
    redirect("/profile/setup")
  }

  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center gap-4 px-4">
          <Link href="/browse">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Back to browse</span>
            </Button>
          </Link>
          <h1 className="text-xl font-semibold">SkillSwap</h1>
        </div>
      </header>

      <main className="flex-1 bg-muted/50 py-8">
        <div className="container mx-auto max-w-2xl px-4">
          <div className="mb-8">
            <h2 className="text-3xl font-bold">Propose a swap</h2>
            <p className="mt-2 text-muted-foreground">Choose a skill you can offer in exchange</p>
          </div>

          <SwapRequestForm
            requesterId={user.id}
            recipientId={params.userId}
            recipientSkill={recipientSkill}
            userSkills={userSkills}
          />
        </div>
      </main>
    </div>
  )
}
