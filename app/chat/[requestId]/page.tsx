import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ChatInterface } from "@/components/chat-interface"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ArrowLeft, CheckCircle } from "lucide-react"

export default async function ChatPage({ params }: { params: Promise<{ requestId: string }> }) {
  const { requestId } = await params
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get the swap request with all details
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
        category,
        time_commitment
      ),
      recipient_skill:skills!swap_requests_recipient_skill_id_fkey (
        id,
        skill_name,
        category,
        time_commitment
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

  // Get existing messages
  const { data: messages } = await supabase
    .from("messages")
    .select(
      `
      *,
      sender:profiles!messages_sender_id_fkey (
        id,
        display_name
      )
    `,
    )
    .eq("swap_request_id", requestId)
    .order("created_at", { ascending: true })

  // Check if there's an existing session
  const { data: session } = await supabase.from("sessions").select("*").eq("swap_request_id", requestId).single()

  const otherUser = user.id === swapRequest.requester_id ? swapRequest.recipient : swapRequest.requester
  const isRequester = user.id === swapRequest.requester_id

  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center gap-4 px-4">
          <Link href="/requests">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Back to requests</span>
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-lg font-semibold">{otherUser?.display_name}</h1>
          </div>
          <Link href={`/session/${requestId}`}>
            <Button variant={session ? "outline" : "default"} size="sm" className="gap-2">
              {session ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  View session
                </>
              ) : (
                "Confirm session"
              )}
            </Button>
          </Link>
        </div>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        <aside className="border-b bg-muted/30 p-4 lg:w-80 lg:border-b-0 lg:border-r">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Skill Exchange</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-1 text-xs text-muted-foreground">{isRequester ? "You teach" : "They teach"}</div>
                <div className="rounded-lg border bg-background p-3">
                  <div className="mb-1 font-semibold">{swapRequest.requester_skill.skill_name}</div>
                  <Badge variant="secondary" className="text-xs">
                    {swapRequest.requester_skill.category}
                  </Badge>
                </div>
              </div>

              <div>
                <div className="mb-1 text-xs text-muted-foreground">{isRequester ? "They teach" : "You teach"}</div>
                <div className="rounded-lg border bg-background p-3">
                  <div className="mb-1 font-semibold">{swapRequest.recipient_skill.skill_name}</div>
                  <Badge variant="secondary" className="text-xs">
                    {swapRequest.recipient_skill.category}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>

        <main className="flex flex-1 flex-col">
          <ChatInterface
            requestId={requestId}
            currentUserId={user.id}
            currentUserName={isRequester ? swapRequest.requester.display_name : swapRequest.recipient.display_name}
            initialMessages={messages || []}
          />
        </main>
      </div>
    </div>
  )
}
