import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { RequestsTabs } from "@/components/requests-tabs"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { LogOut } from "lucide-react"

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const params = await searchParams
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Fetch received requests
  const { data: receivedRequests } = await supabase
    .from("swap_requests")
    .select(
      `
      *,
      requester:profiles!swap_requests_requester_id_fkey (
        id,
        display_name,
        location
      ),
      requester_skill:skills!swap_requests_requester_skill_id_fkey (
        id,
        skill_name,
        category,
        description,
        time_commitment
      ),
      recipient_skill:skills!swap_requests_recipient_skill_id_fkey (
        id,
        skill_name,
        category,
        description,
        time_commitment
      )
    `,
    )
    .eq("recipient_id", user.id)
    .order("created_at", { ascending: false })

  // Fetch sent requests
  const { data: sentRequests } = await supabase
    .from("swap_requests")
    .select(
      `
      *,
      recipient:profiles!swap_requests_recipient_id_fkey (
        id,
        display_name,
        location
      ),
      requester_skill:skills!swap_requests_requester_skill_id_fkey (
        id,
        skill_name,
        category,
        description,
        time_commitment
      ),
      recipient_skill:skills!swap_requests_recipient_skill_id_fkey (
        id,
        skill_name,
        category,
        description,
        time_commitment
      )
    `,
    )
    .eq("requester_id", user.id)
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
            <Link href="/browse">
              <Button variant="ghost">Browse Skills</Button>
            </Link>
            <Link href="/profile">
              <Button variant="ghost">My Profile</Button>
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
          <div className="mb-8">
            <h2 className="text-3xl font-bold">Swap Requests</h2>
            <p className="mt-2 text-muted-foreground">Manage your incoming and outgoing requests</p>
          </div>

          <RequestsTabs
            receivedRequests={receivedRequests || []}
            sentRequests={sentRequests || []}
            currentUserId={user.id}
            defaultTab={params.tab || "received"}
          />
        </div>
      </main>
    </div>
  )
}
