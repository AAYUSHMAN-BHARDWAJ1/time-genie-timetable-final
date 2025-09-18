"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckCircle, AlertTriangle, XCircle, BookOpen, Users, Award, Briefcase } from "lucide-react"

interface ComplianceMetric {
  category: string
  current: number
  required: number
  status: "compliant" | "warning" | "non-compliant"
  description: string
}

const mockComplianceData: ComplianceMetric[] = [
  {
    category: "Total Credits",
    current: 20,
    required: 20,
    status: "compliant",
    description: "Minimum 18-20 credits per semester as per NEP 2020",
  },
  {
    category: "Major Credits",
    current: 12,
    required: 12,
    status: "compliant",
    description: "60% of total credits from major discipline",
  },
  {
    category: "Minor Credits",
    current: 3,
    required: 2,
    status: "compliant",
    description: "Minimum 2 credits from minor discipline",
  },
  {
    category: "Skill Enhancement",
    current: 2,
    required: 2,
    status: "compliant",
    description: "Skill enhancement courses for employability",
  },
  {
    category: "Value-Added Courses",
    current: 2,
    required: 2,
    status: "compliant",
    description: "Courses for holistic development",
  },
  {
    category: "Project Work",
    current: 0,
    required: 4,
    status: "warning",
    description: "Required from 6th semester onwards",
  },
]

export function ComplianceMonitor() {
  const [selectedProgram, setSelectedProgram] = useState("B.Ed")
  const [selectedSemester, setSelectedSemester] = useState("3")

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "compliant":
        return <CheckCircle className="h-4 w-4 text-primary" />
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case "non-compliant":
        return <XCircle className="h-4 w-4 text-destructive" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "compliant":
        return (
          <Badge className="bg-primary/10 text-primary border-primary/20">
            <CheckCircle className="h-3 w-3 mr-1" />
            Compliant
          </Badge>
        )
      case "warning":
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Warning
          </Badge>
        )
      case "non-compliant":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Non-Compliant
          </Badge>
        )
      default:
        return null
    }
  }

  const overallCompliance = Math.round(
    (mockComplianceData.filter((item) => item.status === "compliant").length / mockComplianceData.length) * 100,
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-balance">NEP 2020 Compliance Monitor</h2>
          <p className="text-muted-foreground text-pretty">
            Track and ensure compliance with National Education Policy 2020 guidelines
          </p>
        </div>
        <Badge variant="secondary" className="bg-primary/10 text-primary">
          <BookOpen className="h-3 w-3 mr-1" />
          NEP 2020
        </Badge>
      </div>

      {/* Overall Compliance Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Overall Compliance Status
            <Badge
              className={
                overallCompliance >= 90
                  ? "bg-primary/10 text-primary border-primary/20"
                  : overallCompliance >= 70
                    ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                    : "bg-destructive/10 text-destructive border-destructive/20"
              }
            >
              {overallCompliance}% Compliant
            </Badge>
          </CardTitle>
          <CardDescription>B.Ed Teacher Education - Semester 3 | Academic Year 2024-25</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Progress value={overallCompliance} className="w-full" />
            {overallCompliance >= 90 ? (
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Excellent! Your program is fully compliant with NEP 2020 guidelines.
                </AlertDescription>
              </Alert>
            ) : overallCompliance >= 70 ? (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Good compliance level. Address the warning items to achieve full compliance.
                </AlertDescription>
              </Alert>
            ) : (
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertDescription>
                  Compliance issues detected. Immediate attention required to meet NEP 2020 standards.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="credits" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="credits">Credit Structure</TabsTrigger>
          <TabsTrigger value="distribution">Course Distribution</TabsTrigger>
          <TabsTrigger value="flexibility">Academic Flexibility</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="credits" className="space-y-4">
          <div className="grid gap-4">
            {mockComplianceData.map((metric, index) => (
              <Card key={index}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(metric.status)}
                      <h3 className="font-semibold">{metric.category}</h3>
                    </div>
                    {getStatusBadge(metric.status)}
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Current: {metric.current} credits</span>
                      <span>Required: {metric.required} credits</span>
                    </div>
                    <Progress value={(metric.current / metric.required) * 100} className="w-full" />
                    <p className="text-sm text-muted-foreground">{metric.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Course Category Distribution
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Major Courses</span>
                    <div className="flex items-center gap-2">
                      <Progress value={60} className="w-20" />
                      <span className="text-sm font-medium">60%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Minor Courses</span>
                    <div className="flex items-center gap-2">
                      <Progress value={15} className="w-20" />
                      <span className="text-sm font-medium">15%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Skill Enhancement</span>
                    <div className="flex items-center gap-2">
                      <Progress value={10} className="w-20" />
                      <span className="text-sm font-medium">10%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Value-Added</span>
                    <div className="flex items-center gap-2">
                      <Progress value={10} className="w-20" />
                      <span className="text-sm font-medium">10%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Ability Enhancement</span>
                    <div className="flex items-center gap-2">
                      <Progress value={5} className="w-20" />
                      <span className="text-sm font-medium">5%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Student Enrollment Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Students</span>
                    <span className="font-medium">156</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Compliant Students</span>
                    <span className="font-medium text-primary">148</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Warning Status</span>
                    <span className="font-medium text-yellow-600">6</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Non-Compliant</span>
                    <span className="font-medium text-destructive">2</span>
                  </div>
                  <div className="pt-2 border-t">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Compliance Rate</span>
                      <span className="font-bold text-primary">94.9%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="flexibility" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Academic Bank of Credits (ABC)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">ABC Integration</span>
                  <Badge className="bg-primary/10 text-primary border-primary/20">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Ready
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Credit Transfer</span>
                  <Badge className="bg-primary/10 text-primary border-primary/20">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Enabled
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Multiple Entry/Exit</span>
                  <Badge className="bg-primary/10 text-primary border-primary/20">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Supported
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Industry Integration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Internship Programs</span>
                  <Badge className="bg-primary/10 text-primary border-primary/20">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Active
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Industry Projects</span>
                  <Badge className="bg-primary/10 text-primary border-primary/20">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Available
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Skill Certification</span>
                  <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Pending
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          <div className="space-y-4">
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Excellent Compliance:</strong> Your program structure aligns well with NEP 2020 guidelines.
                Continue maintaining the current credit distribution and course offerings.
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle>Action Items</CardTitle>
                <CardDescription>Recommended actions to improve compliance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                  <div>
                    <p className="font-medium">Project Work Planning</p>
                    <p className="text-sm text-muted-foreground">
                      Plan project work allocation for students entering 6th semester to ensure NEP compliance.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-4 w-4 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium">Skill Enhancement Expansion</p>
                    <p className="text-sm text-muted-foreground">
                      Consider adding more industry-relevant skill enhancement courses to improve employability.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-4 w-4 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium">Interdisciplinary Courses</p>
                    <p className="text-sm text-muted-foreground">
                      Explore more interdisciplinary minor options to enhance the holistic education approach.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
