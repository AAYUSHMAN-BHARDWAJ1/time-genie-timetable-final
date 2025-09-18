"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { TrendingUp, TrendingDown, Users, BookOpen, Calendar, Clock } from "lucide-react"

const enrollmentData = [
  { program: "B.Ed", students: 520, compliance: 96.2 },
  { program: "M.Ed", students: 180, compliance: 95.1 },
  { program: "FYUP", students: 1450, compliance: 94.8 },
  { program: "ITEP", students: 265, compliance: 97.1 },
]

const semesterDistribution = [
  { semester: "Sem 1", count: 425 },
  { semester: "Sem 2", count: 398 },
  { semester: "Sem 3", count: 376 },
  { semester: "Sem 4", count: 352 },
  { semester: "Sem 5", count: 334 },
  { semester: "Sem 6", count: 318 },
  { semester: "Sem 7", count: 298 },
  { semester: "Sem 8", count: 246 },
]

const courseTypeData = [
  { name: "Major", value: 60, color: "#059669" },
  { name: "Minor", value: 15, color: "#10b981" },
  { name: "Skill", value: 10, color: "#34d399" },
  { name: "Value-Added", value: 10, color: "#6ee7b7" },
  { name: "Others", value: 5, color: "#a7f3d0" },
]

export function AnalyticsDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-balance">Analytics Dashboard</h2>
          <p className="text-muted-foreground text-pretty">
            Comprehensive insights into timetable performance and institutional metrics
          </p>
        </div>
        <Badge variant="secondary" className="bg-primary/10 text-primary">
          Real-time Data
        </Badge>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Enrollments</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2,847</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-primary" />
              +12% from last semester
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Course Offerings</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-primary" />
              +8 new courses added
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Timetable Efficiency</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.2%</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-primary" />
              +2.1% optimization
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Generation Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2.3s</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingDown className="h-3 w-3 mr-1 text-primary" />
              -0.8s improvement
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Program Enrollment Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Program-wise Enrollment & Compliance</CardTitle>
            <CardDescription>Student distribution across programs with NEP compliance rates</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={enrollmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="program" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="students" fill="var(--color-primary)" name="Students" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Course Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Course Type Distribution</CardTitle>
            <CardDescription>NEP 2020 compliant course category breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={courseTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {courseTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-2 mt-4">
              {courseTypeData.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm">
                    {item.name} ({item.value}%)
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Semester Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Semester-wise Student Distribution</CardTitle>
          <CardDescription>Current enrollment across all semesters</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={semesterDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="semester" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="var(--color-secondary)" name="Students" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Detailed Program Analytics */}
      <div className="grid gap-6 lg:grid-cols-3">
        {enrollmentData.map((program, index) => (
          <Card key={index}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {program.program}
                <Badge
                  className={
                    program.compliance >= 95
                      ? "bg-primary/10 text-primary border-primary/20"
                      : "bg-yellow-50 text-yellow-700 border-yellow-200"
                  }
                >
                  {program.compliance}%
                </Badge>
              </CardTitle>
              <CardDescription>{program.students} students enrolled</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>NEP Compliance</span>
                  <span>{program.compliance}%</span>
                </div>
                <Progress value={program.compliance} className="w-full" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Timetable Efficiency</span>
                  <span>92.1%</span>
                </div>
                <Progress value={92.1} className="w-full" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Resource Utilization</span>
                  <span>88.7%</span>
                </div>
                <Progress value={88.7} className="w-full" />
              </div>

              <div className="pt-2 border-t space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Active Courses</span>
                  <span>{Math.floor(program.students / 20)} courses</span>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Faculty Assigned</span>
                  <span>{Math.floor(program.students / 30)} faculty</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
