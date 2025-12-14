"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, Clock, Check, X, MessageSquare } from "lucide-react"
import Link from "next/link"

interface Profile {
  id: string
  display_name: string
  location: string | null
}

interface Skill {
  id: string
  skill_name: string
  category: string
  description: string
  time_commitment: string
}

interface SwapRequest {
  id: string
  requester_id: string
  recipient_id: string
  status: string
  message: string | null
  created_at: string
  requester?: Profile
  recipient?: Profile
  requester_skill: Skill
  recipient_skill: Skill
}

interface RequestsTabsProps {
  receivedRequests: SwapRequest[]
  sentRequests: SwapRequest[]
  currentUserId: string
  defaultTab: string
}

export function RequestsTabs({ receivedRequests, sentRequests, currentUserId, defaultTab }: RequestsTabsProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState(defaultTab)
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleAccept = async (requestId: string) => {
    setLoadingId(requestId)
    const supabase = createClient()

    try {
      const { error } = await supabase.from("swap_requests").update({ status: "accepted" }).eq("id", requestId)

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error("[v0] Error accepting request:", error)
    } finally {
      setLoadingId(null)
    }
  }

  const handleDecline = async (requestId: string) => {
    setLoadingId(requestId)
    const supabase = createClient()

    try {
      const { error } = await supabase.from("swap_requests").update({ status: "declined" }).eq("id", requestId)

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error("[v0] Error declining request:", error)
    } finally {
      setLoadingId(null)
    }
  }

  const handleCancel = async (requestId: string) => {
    setLoadingId(requestId)
    const supabase = createClient()

    try {
      const { error } = await supabase.from("swap_requests").update({ status: "cancelled" }).eq("id", requestId)

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error("[v0] Error cancelling request:", error)
    } finally {
      setLoadingId(null)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "secondary",
      accepted: "default",
      declined: "destructive",
      cancelled: "outline",
    }

    return (
      <Badge variant={variants[status] || "secondary"} className="capitalize">
        {status}
      </Badge>
    )
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="received">Received ({receivedRequests.length})</TabsTrigger>
        <TabsTrigger value="sent">Sent ({sentRequests.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="received" className="mt-6">
        {receivedRequests.length === 0 ? (
          <Card>
            <CardContent className="flex min-h-[200px] items-center justify-center">
              <p className="text-muted-foreground">No requests received yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {receivedRequests.map((request) => (
              <Card key={request.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{request.requester?.display_name}</CardTitle>
                      <CardDescription className="mt-1">
                        {request.requester?.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {request.requester.location}
                          </span>
                        )}
                      </CardDescription>
                    </div>
                    {getStatusBadge(request.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border p-3">
                      <div className="mb-1 text-xs text-muted-foreground">They teach</div>
                      <div className="mb-1 font-semibold">{request.requester_skill.skill_name}</div>
                      <Badge variant="secondary" className="mb-2 text-xs">
                        {request.requester_skill.category}
                      </Badge>
                      <p className="mb-2 text-sm text-muted-foreground">{request.requester_skill.description}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {request.requester_skill.time_commitment}
                      </div>
                    </div>

                    <div className="rounded-lg border p-3">
                      <div className="mb-1 text-xs text-muted-foreground">You teach</div>
                      <div className="mb-1 font-semibold">{request.recipient_skill.skill_name}</div>
                      <Badge variant="secondary" className="mb-2 text-xs">
                        {request.recipient_skill.category}
                      </Badge>
                      <p className="mb-2 text-sm text-muted-foreground">{request.recipient_skill.description}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {request.recipient_skill.time_commitment}
                      </div>
                    </div>
                  </div>

                  {request.message && (
                    <div className="rounded-lg bg-muted p-3">
                      <div className="mb-1 text-xs font-medium">Message</div>
                      <p className="text-sm">{request.message}</p>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="flex gap-2">
                  {request.status === "pending" && (
                    <>
                      <Button
                        onClick={() => handleAccept(request.id)}
                        disabled={loadingId === request.id}
                        className="gap-2"
                      >
                        <Check className="h-4 w-4" />
                        Accept
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleDecline(request.id)}
                        disabled={loadingId === request.id}
                        className="gap-2"
                      >
                        <X className="h-4 w-4" />
                        Decline
                      </Button>
                    </>
                  )}
                  {request.status === "accepted" && (
                    <Link href={`/chat/${request.id}`} className="w-full">
                      <Button className="w-full gap-2">
                        <MessageSquare className="h-4 w-4" />
                        Open chat
                      </Button>
                    </Link>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="sent" className="mt-6">
        {sentRequests.length === 0 ? (
          <Card>
            <CardContent className="flex min-h-[200px] items-center justify-center">
              <p className="text-muted-foreground">No requests sent yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {sentRequests.map((request) => (
              <Card key={request.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{request.recipient?.display_name}</CardTitle>
                      <CardDescription className="mt-1">
                        {request.recipient?.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {request.recipient.location}
                          </span>
                        )}
                      </CardDescription>
                    </div>
                    {getStatusBadge(request.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border p-3">
                      <div className="mb-1 text-xs text-muted-foreground">You teach</div>
                      <div className="mb-1 font-semibold">{request.requester_skill.skill_name}</div>
                      <Badge variant="secondary" className="mb-2 text-xs">
                        {request.requester_skill.category}
                      </Badge>
                      <p className="mb-2 text-sm text-muted-foreground">{request.requester_skill.description}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {request.requester_skill.time_commitment}
                      </div>
                    </div>

                    <div className="rounded-lg border p-3">
                      <div className="mb-1 text-xs text-muted-foreground">They teach</div>
                      <div className="mb-1 font-semibold">{request.recipient_skill.skill_name}</div>
                      <Badge variant="secondary" className="mb-2 text-xs">
                        {request.recipient_skill.category}
                      </Badge>
                      <p className="mb-2 text-sm text-muted-foreground">{request.recipient_skill.description}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {request.recipient_skill.time_commitment}
                      </div>
                    </div>
                  </div>

                  {request.message && (
                    <div className="rounded-lg bg-muted p-3">
                      <div className="mb-1 text-xs font-medium">Your message</div>
                      <p className="text-sm">{request.message}</p>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="flex gap-2">
                  {request.status === "pending" && (
                    <Button
                      variant="outline"
                      onClick={() => handleCancel(request.id)}
                      disabled={loadingId === request.id}
                      className="gap-2"
                    >
                      <X className="h-4 w-4" />
                      Cancel request
                    </Button>
                  )}
                  {request.status === "accepted" && (
                    <Link href={`/chat/${request.id}`} className="w-full">
                      <Button className="w-full gap-2">
                        <MessageSquare className="h-4 w-4" />
                        Open chat
                      </Button>
                    </Link>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </TabsContent>
    </Tabs>
  )
}
