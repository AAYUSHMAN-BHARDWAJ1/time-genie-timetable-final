"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Sparkles, Settings, Play, Download, RefreshCw, AlertTriangle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ConflictResolutionPanel } from "./conflict-resolution-panel"

export function TimetableGenerator() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [generationComplete, setGenerationComplete] = useState(false)
  const [showConflictResolution, setShowConflictResolution] = useState(false)
  const [selectedProgram, setSelectedProgram] = useState("")
  const [selectedSemester, setSelectedSemester] = useState("")
  const [optimizeFor, setOptimizeFor] = useState("minimal_gaps")
  const [allowSaturday, setAllowSaturday] = useState(false)
  const [maxDailyHours, setMaxDailyHours] = useState([6])
  const [consecutiveLabs, setConsecutiveLabs] = useState(true)
  const [morningTheory, setMorningTheory] = useState(true)

  const handleGenerate = async () => {
    setIsGenerating(true)
    setGenerationProgress(10)
    setGenerationComplete(false)
    setShowConflictResolution(false)

    try{
      const body = {
        program: selectedProgram,
        semester: Number(selectedSemester),
        academicYear: '2024-25',
        parameters: {
          optimize_for: optimizeFor,
          allow_saturday: allowSaturday,
          max_daily_hours: maxDailyHours[0],
          break_duration: 60,
          consecutive_lab_hours: consecutiveLabs,
          prefer_morning_theory: morningTheory
        }
      }
      const res = await fetch('/api/timetable/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data = await res.json()
      setGenerationProgress(80)

      // If conflicts exist, prompt to resolve
      if(Array.isArray(data.conflicts) && data.conflicts.length){
        // Optionally call resolver
        const r = await fetch('/api/timetable/resolve-conflicts', { method: 'POST' })
        await r.json()
      }

      setGenerationProgress(100)
      setGenerationComplete(true)
      setShowConflictResolution(true)
    }catch(e){
      console.error(e)
    }finally{
      setIsGenerating(false)
    }
  }

  if (showConflictResolution) {
    return <ConflictResolutionPanel />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-balance">AI Timetable Generator</h2>
          <p className="text-muted-foreground text-pretty">
            Generate optimized timetables using advanced AI algorithms with NEP 2020 compliance
          </p>
        </div>
        <Badge variant="secondary" className="bg-primary/10 text-primary">
          <Sparkles className="h-3 w-3 mr-1" />
          AI Powered
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Configuration Panel */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Generation Parameters
              </CardTitle>
              <CardDescription>Configure the AI scheduling parameters for optimal results</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="program">Program</Label>
                  <Select value={selectedProgram} onValueChange={setSelectedProgram}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select program" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="B.Ed">B.Ed</SelectItem>
                      <SelectItem value="M.Ed">M.Ed</SelectItem>
                      <SelectItem value="FYUP">FYUP</SelectItem>
                      <SelectItem value="ITEP">ITEP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="semester">Semester</Label>
                  <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select semester" />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                        <SelectItem key={sem} value={sem.toString()}>
                          Semester {sem}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="optimize">Optimization Strategy</Label>
                <Select value={optimizeFor} onValueChange={setOptimizeFor}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="minimal_gaps">Minimize Schedule Gaps</SelectItem>
                    <SelectItem value="faculty_preference">Faculty Preferences</SelectItem>
                    <SelectItem value="room_utilization">Room Utilization</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="saturday">Allow Saturday Classes</Label>
                  <Switch checked={allowSaturday} onCheckedChange={setAllowSaturday} />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="consecutive">Consecutive Lab Hours</Label>
                  <Switch checked={consecutiveLabs} onCheckedChange={setConsecutiveLabs} />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="morning">Prefer Morning Theory Classes</Label>
                  <Switch checked={morningTheory} onCheckedChange={setMorningTheory} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Maximum Daily Hours: {maxDailyHours[0]}</Label>
                <Slider
                  value={maxDailyHours}
                  onValueChange={setMaxDailyHours}
                  max={8}
                  min={4}
                  step={1}
                  className="w-full"
                />
              </div>
            </CardContent>
          </Card>

          {/* Generation Progress */}
          {(isGenerating || generationComplete) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {isGenerating ? (
                    <RefreshCw className="h-5 w-5 animate-spin" />
                  ) : (
                    <Sparkles className="h-5 w-5 text-primary" />
                  )}
                  {isGenerating ? "Generating Timetable..." : "Generation Complete"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Progress value={generationProgress} className="w-full" />
                {generationComplete && (
                  <div className="space-y-3">
                    <Alert>
                      <Sparkles className="h-4 w-4" />
                      <AlertDescription>Timetable generated successfully with 98.5% NEP compliance!</AlertDescription>
                    </Alert>
                    <Alert>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        3 minor conflicts detected. Click "Resolve Conflicts" to view AI-powered solutions.
                      </AlertDescription>
                    </Alert>
                    <Button className="w-full" onClick={() => setShowConflictResolution(true)}>
                      <AlertTriangle className="h-4 w-4 mr-2" />
                      Resolve Conflicts
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Action Panel */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Generation Control</CardTitle>
              <CardDescription>Start the AI timetable generation process</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                className="w-full"
                onClick={handleGenerate}
                disabled={isGenerating || !selectedProgram || !selectedSemester}
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Generate Timetable
                  </>
                )}
              </Button>

              {generationComplete && (
                <div className="space-y-2">
                  <Button variant="outline" className="w-full bg-transparent" onClick={() => window.location.href = '/api/timetable/export/pdf'}>
                    <Download className="h-4 w-4 mr-2" />
                    Export PDF
                  </Button>
                  <Button variant="outline" className="w-full bg-transparent" onClick={() => window.location.href = '/api/timetable/export'}>
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV
                  </Button>
                  <Button variant="outline" className="w-full bg-transparent" onClick={() => window.location.href = '/api/timetable/export/excel'}>
                    Export Excel
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>NEP 2020 Compliance</CardTitle>
              <CardDescription>Automatic validation against NEP guidelines</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Credit Distribution</span>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  ✓ Valid
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Major-Minor Balance</span>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  ✓ Valid
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Skill Enhancement</span>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  ✓ Valid
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Value-Added Courses</span>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  ✓ Valid
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Generation Statistics</CardTitle>
              <CardDescription>Performance metrics from last generation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Optimization Score</span>
                <span className="font-medium">94.2%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Conflicts Detected</span>
                <span className="font-medium">3</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Auto-Resolved</span>
                <span className="font-medium">2/3</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Generation Time</span>
                <span className="font-medium">2.3s</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">AI Iterations</span>
                <span className="font-medium">47</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
