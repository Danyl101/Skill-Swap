"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Star, ArrowRightLeft } from "lucide-react"
import { cn } from "@/lib/utils"

interface Profile {
  id: string
  display_name: string
}

interface Skill {
  id: string
  skill_name: string
  category: string
}

interface SwapRequest {
  requester_id: string
  recipient_id: string
  requester: Profile
  recipient: Profile
  requester_skill: Skill
  recipient_skill: Skill
}

interface SessionConfirmationProps {
  sessionId: string
  requestId: string
  currentUserId: string
  isRequester: boolean
  otherUserName: string
  swapRequest: SwapRequest
  currentUserConfirmed: boolean
  otherUserConfirmed: boolean
  currentUserRating: number | null
  currentUserFeedback: string | null
  isCompleted: boolean
}

export function SessionConfirmation({
  sessionId,
  requestId,
  currentUserId,
  isRequester,
  otherUserName,
  swapRequest,
  currentUserConfirmed,
  otherUserConfirmed,
  currentUserRating,
  currentUserFeedback,
  isCompleted,
}: SessionConfirmationProps) {
  const router = useRouter()
  const [rating, setRating] = useState<number>(currentUserRating || 0)
  const [feedback, setFeedback] = useState(currentUserFeedback || "")
  const [hoveredRating, setHoveredRating] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleConfirm = async () => {
    if (rating === 0) {
      setError("Please provide a rating")
      return
    }

    setIsLoading(true)
    setError(null)

    const supabase = createClient()

    try {
      const updateData = isRequester
        ? {
            requester_confirmed: true,
            requester_rating: rating,
            requester_feedback: feedback || null,
          }
        : {
            recipient_confirmed: true,
            recipient_rating: rating,
            recipient_feedback: feedback || null,
          }

      // Check if other user has already confirmed
      const { data: currentSession } = await supabase.from("sessions").select("*").eq("id", sessionId).single()

      const bothConfirmed = isRequester ? currentSession?.recipient_confirmed : currentSession?.requester_confirmed

      if (bothConfirmed) {
        // Mark as completed
        updateData.completed_at = new Date().toISOString()
      }

      const { error: updateError } = await supabase.from("sessions").update(updateData).eq("id", sessionId)

      if (updateError) throw updateError

      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const canEdit = !currentUserConfirmed && !isCompleted

  return (
    <div className="space-y-6">
      {isCompleted && (
        <Card className="border-green-500/50 bg-green-50 dark:bg-green-950/20">
          <CardContent className="flex items-center gap-3 pt-6">
            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-500" />
            <p className="font-medium text-green-900 dark:text-green-100">
              Session completed! Both participants have confirmed.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Skill Exchange Summary</CardTitle>
          <CardDescription>Confirm the session details below</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border p-4">
                <div className="mb-1 text-xs text-muted-foreground">{isRequester ? "You taught" : "They taught"}</div>
                <div className="mb-1 font-semibold">{swapRequest.requester_skill.skill_name}</div>
                <Badge variant="secondary">{swapRequest.requester_skill.category}</Badge>
              </div>

              <div className="flex items-center justify-center">
                <ArrowRightLeft className="h-5 w-5 text-muted-foreground" />
              </div>

              <div className="rounded-lg border p-4 md:col-start-2">
                <div className="mb-1 text-xs text-muted-foreground">{isRequester ? "They taught" : "You taught"}</div>
                <div className="mb-1 font-semibold">{swapRequest.recipient_skill.skill_name}</div>
                <Badge variant="secondary">{swapRequest.recipient_skill.category}</Badge>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-lg border p-4">
              <div className="flex-1">
                <div className="font-medium">Your confirmation</div>
                <div className="text-sm text-muted-foreground">
                  {currentUserConfirmed ? "Confirmed" : "Not confirmed yet"}
                </div>
              </div>
              {currentUserConfirmed && <CheckCircle2 className="h-5 w-5 text-green-600" />}
            </div>

            <div className="flex items-center gap-4 rounded-lg border p-4">
              <div className="flex-1">
                <div className="font-medium">{otherUserName}&apos;s confirmation</div>
                <div className="text-sm text-muted-foreground">
                  {otherUserConfirmed ? "Confirmed" : "Waiting for confirmation"}
                </div>
              </div>
              {otherUserConfirmed && <CheckCircle2 className="h-5 w-5 text-green-600" />}
            </div>
          </div>
        </CardContent>
      </Card>

      {!currentUserConfirmed && (
        <Card>
          <CardHeader>
            <CardTitle>Rate your experience</CardTitle>
            <CardDescription>Share your thoughts about this skill exchange</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Rating</Label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => canEdit && setRating(value)}
                    onMouseEnter={() => setHoveredRating(value)}
                    onMouseLeave={() => setHoveredRating(0)}
                    disabled={!canEdit}
                    className="transition-transform hover:scale-110 disabled:cursor-not-allowed"
                  >
                    <Star
                      className={cn(
                        "h-8 w-8 transition-colors",
                        (hoveredRating || rating) >= value
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-muted-foreground",
                      )}
                    />
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <p className="text-sm text-muted-foreground">
                  {rating === 1 && "Poor experience"}
                  {rating === 2 && "Below average"}
                  {rating === 3 && "Average"}
                  {rating === 4 && "Good experience"}
                  {rating === 5 && "Excellent experience"}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="feedback">Feedback (optional)</Label>
              <Textarea
                id="feedback"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="What did you learn? How was the experience?"
                rows={4}
                disabled={!canEdit}
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button onClick={handleConfirm} disabled={isLoading || !canEdit} size="lg" className="w-full">
              {isLoading ? "Confirming..." : "Confirm session"}
            </Button>
          </CardContent>
        </Card>
      )}

      {currentUserConfirmed && (
        <Card>
          <CardHeader>
            <CardTitle>Your rating</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <Star
                  key={value}
                  className={cn(
                    "h-6 w-6",
                    (currentUserRating || 0) >= value ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground",
                  )}
                />
              ))}
            </div>
            {currentUserFeedback && (
              <div className="rounded-lg bg-muted p-4">
                <div className="mb-1 text-xs font-medium">Your feedback</div>
                <p className="text-sm">{currentUserFeedback}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
