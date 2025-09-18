import { NextResponse } from 'next/server'
import { NEP2020RulesEngine } from '@/lib/nep-rules-engine'
import { EduAladdinDB } from '@/lib/database'

export async function POST(req: Request){
  try{
    const { studentId } = await req.json() as { studentId: string }
    const db = EduAladdinDB.getInstance()
    const rules = NEP2020RulesEngine.getInstance()

    const student = db.getStudents().find(s => s.student_id === studentId)
    if(!student) return NextResponse.json({ error: 'Student not found' }, { status: 404 })

    // For demo, use all courses as enrolled courses; in real app, use student enrollments
    const courses = db.getCourses()
    const compliance = rules.validateStudentCompliance(student, courses)
    return NextResponse.json(compliance)
  }catch(err:any){
    return NextResponse.json({ error: err?.message || 'Failed to compute compliance' }, { status: 500 })
  }
}
