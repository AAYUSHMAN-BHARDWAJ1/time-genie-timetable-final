"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { AlertTriangle, CheckCircle, XCircle, RefreshCw, Eye, Clock, Users, MapPin, User } from "lucide-react"

interface ConflictItem {
  id: string
  type: "room" | "faculty" | "student" | "resource"
  severity: "high" | "medium" | "low"
  description: string
  affected_courses: string[]
  affected_faculty: string[]
  affected_rooms: string[]
  resolution_suggestions: {
    type: string
    description: string
    confidence: number
    impact: "low" | "medium" | "high"
    auto_applicable: boolean
  }[]
}

const mockConflicts: ConflictItem[] = [
  {
    id: "CONF001",
    type: "room",
    severity: "high",
    description: "Room R101 double-booked for Monday 10:00-11:00",
    affected_courses: ["CS301", "CS302"],
    affected_faculty: ["Dr. Amit Kumar", "Prof. Sunita Verma"],
    affected_rooms: ["R101"],
    resolution_suggestions: [
      {
        type: "reassign_room",
        description: "Move CS302 to Room R102 (Computer Lab 2)",
        confidence: 90,
        impact: "low",
        auto_applicable: true,
      },
      {
        type: "reschedule",
        description: "Reschedule CS302 to Monday 11:00-12:00",
        confidence: 75,
        impact: "medium",
        auto_applicable: false,
      },
    ],
  },
  {
    id: "CONF002",
    type: "faculty",
    severity: "medium",
    description: "Dr. Rajesh Agarwal assigned to two courses simultaneously",
    affected_courses: ["COM301", "BA201"],
    affected_faculty: ["Dr. Rajesh Agarwal"],
    affected_rooms: ["R202", "R203"],
    resolution_suggestions: [
      {
        type: "reassign_faculty",
        description: "Assign Prof. Sunita Verma to BA201",
        confidence: 85,
        impact: "low",
        auto_applicable: true,
      },
      {
        type: "reschedule",
        description: "Move BA201 to Tuesday 14:00-15:00",
        confidence: 70,
        impact: "medium",
        auto_applicable: false,
      },
    ],
  },
  {
    id: "CONF003",
    type: "resource",
    severity: "low",
    description: "Room R201 capacity (60) insufficient for CS301 (80 students)",
    affected_courses: ["CS301"],
    affected_faculty: ["Dr. Amit Kumar"],
    affected_rooms: ["R201"],
    resolution_suggestions: [
      {
        type: "reassign_room",
        description: "Move to Main Auditorium (200 capacity)",
        confidence: 95,
        impact: "low",
        auto_applicable: true,
      },
      {
        type: "split_session",
        description: "Split into two sessions of 40 students each",
        confidence: 60,
        impact: "high",
        auto_applicable: false,
      },
    ],
  },
]

export function ConflictResolutionPanel() {
  const [selectedConflict, setSelectedConflict] = useState<ConflictItem | null>(null)
  const [resolutionInProgress, setResolutionInProgress] = useState(false)
  const [resolvedConflicts, setResolvedConflicts] = useState<string[]>([])

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-destructive/10 text-destructive border-destructive/20"
      case "medium":
        return "bg-yellow-50 text-yellow-700 border-yellow-200"
      case "low":
        return "bg-blue-50 text-blue-700 border-blue-200"
      default:
        return "bg-muted"
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "high":
        return <XCircle className="h-4 w-4" />
      case "medium":
        return <AlertTriangle className="h-4 w-4" />
      case "low":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return null
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "room":
        return <MapPin className="h-4 w-4" />
      case "faculty":
        return <User className="h-4 w-4" />
      case "student":
        return <Users className="h-4 w-4" />
      case "resource":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return null
    }
  }

  const handleApplyResolution = async (conflictId: string, resolutionIndex: number) => {
    setResolutionInProgress(true)

    // Simulate resolution process
    await new Promise((resolve) => setTimeout(resolve, 2000))

    setResolvedConflicts([...resolvedConflicts, conflictId])
    setResolutionInProgress(false)
  }

  const activeConflicts = mockConflicts.filter((c) => !resolvedConflicts.includes(c.id))
  const resolutionRate = ((mockConflicts.length - activeConflicts.length) / mockConflicts.length) * 100

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-balance">Conflict Resolution Center</h2>
          <p className="text-muted-foreground text-pretty">
            Identify and resolve scheduling conflicts with AI-powered suggestions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            className={
              activeConflicts.length === 0
                ? "bg-primary/10 text-primary border-primary/20"
                : "bg-yellow-50 text-yellow-700 border-yellow-200"
            }
          >
            {activeConflicts.length} Active Conflicts
          </Badge>
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Scan for Conflicts
          </Button>
        </div>
      </div>

      {/* Resolution Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Resolution Progress
            <Badge className="bg-primary/10 text-primary border-primary/20">{resolutionRate.toFixed(1)}%</Badge>
          </CardTitle>
          <CardDescription>Overall conflict resolution status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Progress value={resolutionRate} className="w-full" />
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary">{mockConflicts.length - activeConflicts.length}</div>
                <div className="text-sm text-muted-foreground">Resolved</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-600">{activeConflicts.length}</div>
                <div className="text-sm text-muted-foreground">Pending</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{mockConflicts.length}</div>
                <div className="text-sm text-muted-foreground">Total</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Conflicts List */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Conflicts</CardTitle>
              <CardDescription>Conflicts requiring attention and resolution</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeConflicts.length === 0 ? (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    No active conflicts detected. Your timetable is optimally scheduled!
                  </AlertDescription>
                </Alert>
              ) : (
                activeConflicts.map((conflict) => (
                  <Card
                    key={conflict.id}
                    className={`cursor-pointer transition-colors ${
                      selectedConflict?.id === conflict.id ? "ring-2 ring-primary" : ""
                    }`}
                    onClick={() => setSelectedConflict(conflict)}
                  >
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {getTypeIcon(conflict.type)}
                          <span className="font-medium capitalize">{conflict.type} Conflict</span>
                        </div>
                        <Badge className={getSeverityColor(conflict.severity)}>
                          {getSeverityIcon(conflict.severity)}
                          <span className="ml-1 capitalize">{conflict.severity}</span>
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{conflict.description}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Courses: {conflict.affected_courses.join(", ")}</span>
                        <span>Faculty: {conflict.affected_faculty.length}</span>
                        <span>Rooms: {conflict.affected_rooms.length}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Resolution Panel */}
        <div className="space-y-4">
          {selectedConflict ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {getTypeIcon(selectedConflict.type)}
                  Resolution Options
                </CardTitle>
                <CardDescription>AI-suggested solutions for {selectedConflict.id}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedConflict.resolution_suggestions.map((suggestion, index) => (
                  <Card key={index} className="border-l-4 border-l-primary">
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium capitalize">{suggestion.type.replace("_", " ")}</span>
                        <Badge variant="outline" className="bg-primary/10 text-primary">
                          {suggestion.confidence}% confidence
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{suggestion.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs">
                          <span>Impact:</span>
                          <Badge
                            variant="outline"
                            className={
                              suggestion.impact === "low"
                                ? "bg-primary/10 text-primary"
                                : suggestion.impact === "medium"
                                  ? "bg-yellow-50 text-yellow-700"
                                  : "bg-destructive/10 text-destructive"
                            }
                          >
                            {suggestion.impact}
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          {suggestion.auto_applicable ? (
                            <Button
                              size="sm"
                              onClick={() => handleApplyResolution(selectedConflict.id, index)}
                              disabled={resolutionInProgress}
                            >
                              {resolutionInProgress ? (
                                <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                              ) : (
                                <CheckCircle className="h-3 w-3 mr-1" />
                              )}
                              Apply
                            </Button>
                          ) : (
                            <Button variant="outline" size="sm">
                              <Eye className="h-3 w-3 mr-1" />
                              Review
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Select a Conflict</CardTitle>
                <CardDescription>Choose a conflict from the list to view resolution options</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Click on a conflict to see AI-powered resolution suggestions</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start bg-transparent">
                <RefreshCw className="h-4 w-4 mr-2" />
                Auto-Resolve All
              </Button>
              <Button variant="outline" className="w-full justify-start bg-transparent">
                <Eye className="h-4 w-4 mr-2" />
                Preview Changes
              </Button>
              <Button variant="outline" className="w-full justify-start bg-transparent">
                <Clock className="h-4 w-4 mr-2" />
                Schedule Review
              </Button>
            </CardContent>
          </Card>

          {/* Resolution Statistics */}
          <Card>
            <CardHeader>
              <CardTitle>Resolution Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Success Rate</span>
                <span className="font-medium">94.2%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Avg Resolution Time</span>
                <span className="font-medium">1.8s</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Auto-Applied</span>
                <span className="font-medium">67%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Manual Review</span>
                <span className="font-medium">33%</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
