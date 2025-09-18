"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, MapPin, User, BookOpen, Edit, Download, Filter } from "lucide-react"

interface TimetableSlot {
  id: string
  course: string
  courseCode: string
  faculty: string
  room: string
  type: "theory" | "practical" | "tutorial"
  time: string
  duration: number
}

const mockTimetableData: Record<string, TimetableSlot[]> = {
  Monday: [
    {
      id: "1",
      course: "Data Structures and Algorithms",
      courseCode: "CS301",
      faculty: "Dr. Amit Kumar",
      room: "R201",
      type: "theory",
      time: "09:00-10:00",
      duration: 60,
    },
    {
      id: "2",
      course: "Database Management Systems",
      courseCode: "CS302",
      faculty: "Prof. Sunita Verma",
      room: "R101",
      type: "practical",
      time: "10:00-12:00",
      duration: 120,
    },
    {
      id: "3",
      course: "Business Analytics Fundamentals",
      courseCode: "BA201",
      faculty: "Dr. Rajesh Agarwal",
      room: "R202",
      type: "theory",
      time: "14:00-15:00",
      duration: 60,
    },
  ],
  Tuesday: [
    {
      id: "4",
      course: "Web Technologies",
      courseCode: "IT401",
      faculty: "Ms. Kavya Reddy",
      room: "R102",
      type: "practical",
      time: "09:00-11:00",
      duration: 120,
    },
    {
      id: "5",
      course: "Communication Skills",
      courseCode: "VA101",
      faculty: "Prof. Sunita Verma",
      room: "R301",
      type: "theory",
      time: "11:00-12:00",
      duration: 60,
    },
  ],
  Wednesday: [
    {
      id: "6",
      course: "Data Structures and Algorithms",
      courseCode: "CS301",
      faculty: "Dr. Amit Kumar",
      room: "R201",
      type: "tutorial",
      time: "10:00-11:00",
      duration: 60,
    },
    {
      id: "7",
      course: "Python Programming",
      courseCode: "SK101",
      faculty: "Ms. Kavya Reddy",
      room: "R101",
      type: "practical",
      time: "14:00-16:00",
      duration: 120,
    },
  ],
  Thursday: [
    {
      id: "8",
      course: "Financial Accounting",
      courseCode: "COM301",
      faculty: "Dr. Rajesh Agarwal",
      room: "R202",
      type: "theory",
      time: "09:00-10:00",
      duration: 60,
    },
    {
      id: "9",
      course: "Machine Learning",
      courseCode: "ML401",
      faculty: "Ms. Kavya Reddy",
      room: "R102",
      type: "theory",
      time: "11:00-12:00",
      duration: 60,
    },
  ],
  Friday: [
    {
      id: "10",
      course: "Database Management Systems",
      courseCode: "CS302",
      faculty: "Prof. Sunita Verma",
      room: "R201",
      type: "theory",
      time: "09:00-10:00",
      duration: 60,
    },
    {
      id: "11",
      course: "Business Analytics Fundamentals",
      courseCode: "BA201",
      faculty: "Dr. Rajesh Agarwal",
      room: "R101",
      type: "practical",
      time: "15:00-17:00",
      duration: 120,
    },
  ],
}

export function TimetableViewer() {
  const [selectedProgram, setSelectedProgram] = useState("B.Ed")
  const [selectedSemester, setSelectedSemester] = useState("5")
  const [selectedView, setSelectedView] = useState("week")

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
  const timeSlots = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"]

  const getSlotColor = (type: string) => {
    switch (type) {
      case "theory":
        return "bg-primary/10 border-primary/20 text-primary"
      case "practical":
        return "bg-secondary/10 border-secondary/20 text-secondary"
      case "tutorial":
        return "bg-accent/10 border-accent/20 text-accent"
      default:
        return "bg-muted"
    }
  }

  const getSlotIcon = (type: string) => {
    switch (type) {
      case "theory":
        return <BookOpen className="h-3 w-3" />
      case "practical":
        return <Edit className="h-3 w-3" />
      case "tutorial":
        return <User className="h-3 w-3" />
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-balance">Timetable Viewer</h2>
          <p className="text-muted-foreground text-pretty">
            View and manage generated timetables with interactive calendar interface
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Timetable Controls
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Program:</label>
              <Select value={selectedProgram} onValueChange={setSelectedProgram}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="B.Ed">B.Ed</SelectItem>
                  <SelectItem value="M.Ed">M.Ed</SelectItem>
                  <SelectItem value="FYUP">FYUP</SelectItem>
                  <SelectItem value="ITEP">ITEP</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Semester:</label>
              <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                <SelectTrigger className="w-32">
                  <SelectValue />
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

            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">View:</label>
              <Select value={selectedView} onValueChange={setSelectedView}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Week View</SelectItem>
                  <SelectItem value="day">Day View</SelectItem>
                  <SelectItem value="faculty">Faculty View</SelectItem>
                  <SelectItem value="room">Room View</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timetable Grid */}
      <Card>
        <CardHeader>
          <CardTitle>
            {selectedProgram} - Semester {selectedSemester} Timetable
          </CardTitle>
          <CardDescription>Academic Year 2024-25 | Generated on Dec 17, 2024</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="grid grid-cols-6 gap-2 min-w-[800px]">
              {/* Header */}
              <div className="font-medium text-center p-2 bg-muted rounded-lg">Time</div>
              {days.map((day) => (
                <div key={day} className="font-medium text-center p-2 bg-muted rounded-lg">
                  {day}
                </div>
              ))}

              {/* Time slots */}
              {timeSlots.map((time) => (
                <>
                  <div key={time} className="text-sm text-center p-2 bg-muted/50 rounded-lg font-mono">
                    {time}
                  </div>
                  {days.map((day) => {
                    const daySlots = mockTimetableData[day] || []
                    const slot = daySlots.find((s) => s.time.startsWith(time))

                    return (
                      <div key={`${day}-${time}`} className="min-h-[60px] p-1">
                        {slot ? (
                          <div
                            className={`p-2 rounded-lg border text-xs space-y-1 h-full ${getSlotColor(slot.type)} ${
                              slot.duration > 60 ? "row-span-2" : ""
                            }`}
                          >
                            <div className="flex items-center gap-1">
                              {getSlotIcon(slot.type)}
                              <Badge variant="outline" className="text-xs px-1 py-0">
                                {slot.courseCode}
                              </Badge>
                            </div>
                            <div className="font-medium text-xs leading-tight">{slot.course}</div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <User className="h-3 w-3" />
                              {slot.faculty}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="h-3 w-3" />
                              {slot.room}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {slot.time}
                            </div>
                          </div>
                        ) : (
                          <div className="h-full border-2 border-dashed border-muted rounded-lg"></div>
                        )}
                      </div>
                    )
                  })}
                </>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle>Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-primary/10 border border-primary/20"></div>
              <span className="text-sm">Theory Classes</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-secondary/10 border border-secondary/20"></div>
              <span className="text-sm">Practical Sessions</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-accent/10 border border-accent/20"></div>
              <span className="text-sm">Tutorial Classes</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
