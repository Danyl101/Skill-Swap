import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { SessionConfirmation } from "@/components/session-confirmation"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default async function SessionPage({ params }: { params: Promise<{ requestId: string }> }) {
  const { requestId } = await params
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get the swap request
  const { data: swapRequest } = await supabase
    .from("swap_requests")
    .select(
      `
      *,
      requester:profiles!swap_requests_requester_id_fkey (
        id,
        display_name
      ),
      recipient:profiles!swap_requests_recipient_id_fkey (
        id,
        display_name
      ),
      requester_skill:skills!swap_requests_requester_skill_id_fkey (
        id,
        skill_name,
        category
      ),
      recipient_skill:skills!swap_requests_recipient_skill_id_fkey (
        id,
        skill_name,
        category
      )
    `,
    )
    .eq("id", requestId)
    .single()

  if (!swapRequest) {
    redirect("/requests")
  }

  // Verify user is part of this swap
  if (swapRequest.requester_id !== user.id && swapRequest.recipient_id !== user.id) {
    redirect("/requests")
  }

  // Check if swap is accepted
  if (swapRequest.status !== "accepted") {
    redirect("/requests")
  }

  // Get or create session
  const session = await supabase.from("sessions").select("*").eq("swap_request_id", requestId).single()

  if (!session.data) {
    // Create new session
    const { data: newSession, error: sessionError } = await supabase
      .from("sessions")
      .insert({
        swap_request_id: requestId,
        requester_confirmed: false,
        recipient_confirmed: false,
      })
      .select()
      .single()

    if (sessionError) {
      console.error("[v0] Error creating session:", sessionError)
      redirect("/requests")
    }

    session.data = newSession
  }

  const isRequester = user.id === swapRequest.requester_id
  const otherUser = isRequester ? swapRequest.recipient : swapRequest.requester
  const currentUserConfirmed = isRequester ? session.data.requester_confirmed : session.data.recipient_confirmed
  const otherUserConfirmed = isRequester ? session.data.recipient_confirmed : session.data.requester_confirmed
  const currentUserRating = isRequester ? session.data.requester_rating : session.data.recipient_rating
  const currentUserFeedback = isRequester ? session.data.requester_feedback : session.data.recipient_feedback

  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center gap-4 px-4">
          <Link href={`/chat/${requestId}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Back to chat</span>
            </Button>
          </Link>
          <h1 className="text-xl font-semibold">Session Confirmation</h1>
        </div>
      </header>

      <main className="flex-1 bg-muted/50 py-8">
        <div className="container mx-auto max-w-2xl px-4">
          <SessionConfirmation
            sessionId={session.data.id}
            requestId={requestId}
            currentUserId={user.id}
            isRequester={isRequester}
            otherUserName={otherUser?.display_name || "Other user"}
            swapRequest={swapRequest}
            currentUserConfirmed={currentUserConfirmed}
            otherUserConfirmed={otherUserConfirmed}
            currentUserRating={currentUserRating}
            currentUserFeedback={currentUserFeedback}
            isCompleted={!!session.data.completed_at}
          />
        </div>
      </main>
    </div>
  )
}
