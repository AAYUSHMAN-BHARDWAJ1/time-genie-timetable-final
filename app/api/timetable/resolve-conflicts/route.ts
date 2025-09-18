import { NextResponse } from 'next/server'
import { ConflictResolver } from '@/lib/conflict-resolver'
import { EduAladdinDB } from '@/lib/database'

export async function POST(){
  try{
    const db = EduAladdinDB.getInstance()
    const resolver = new ConflictResolver()
    const { resolved_timetable, resolutions, unresolved_conflicts, success_rate } = await resolver.resolveAllConflicts(db.getTimetable())
    db.setTimetable(resolved_timetable)
    return NextResponse.json({ resolved_timetable, resolutions, unresolved_conflicts, success_rate })
  }catch(err:any){
    return NextResponse.json({ error: err?.message || 'Failed to resolve conflicts' }, { status: 500 })
  }
}
