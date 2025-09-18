-- Database schema creation for EduAladdin NEP 2020 timetable system

-- Students table
CREATE TABLE IF NOT EXISTS students (
    student_id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    program VARCHAR(20) NOT NULL CHECK (program IN ('B.Ed', 'M.Ed', 'FYUP', 'ITEP')),
    semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 8),
    academic_year VARCHAR(10) NOT NULL,
    major VARCHAR(50) NOT NULL,
    minor VARCHAR(50),
    skill_courses TEXT[], -- Array of skill course names
    value_added_courses TEXT[], -- Array of value-added course names
    enrolled_credits INTEGER NOT NULL DEFAULT 0,
    has_internship BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Faculty table
CREATE TABLE IF NOT EXISTS faculty (
    faculty_id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    department VARCHAR(50) NOT NULL,
    subjects TEXT[] NOT NULL, -- Array of subjects they can teach
    expertise_tags TEXT[], -- Array of expertise areas
    max_weekly_hours INTEGER NOT NULL DEFAULT 18,
    available_slots JSONB, -- JSON array of available time slots
    preferred_mode VARCHAR(20) DEFAULT 'all' CHECK (preferred_mode IN ('theory', 'lab', 'project', 'all')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Courses table
CREATE TABLE IF NOT EXISTS courses (
    course_code VARCHAR(20) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    credits INTEGER NOT NULL,
    theory_credits INTEGER NOT NULL DEFAULT 0,
    practical_credits INTEGER NOT NULL DEFAULT 0,
    category VARCHAR(30) NOT NULL CHECK (category IN ('Major', 'Minor', 'Skill', 'Value-Added', 'Ability Enhancement')),
    duration_hours_per_week INTEGER NOT NULL,
    preferred_room_type VARCHAR(20) DEFAULT 'classroom' CHECK (preferred_room_type IN ('classroom', 'lab', 'seminar', 'auditorium')),
    max_class_size INTEGER NOT NULL DEFAULT 60,
    prerequisites TEXT[], -- Array of prerequisite course codes
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rooms table
CREATE TABLE IF NOT EXISTS rooms (
    room_id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    capacity INTEGER NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('classroom', 'lab', 'seminar', 'auditorium')),
    resources TEXT[], -- Array of available resources
    available_slots JSONB, -- JSON array of available time slots
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Timetable entries table
CREATE TABLE IF NOT EXISTS timetable (
    timetable_id VARCHAR(50) PRIMARY KEY,
    course_code VARCHAR(20) NOT NULL REFERENCES courses(course_code),
    faculty_id VARCHAR(20) NOT NULL REFERENCES faculty(faculty_id),
    room_id VARCHAR(20) NOT NULL REFERENCES rooms(room_id),
    time_slot JSONB NOT NULL, -- JSON object with day, start_time, end_time, duration
    batch_id VARCHAR(50) NOT NULL,
    semester INTEGER NOT NULL,
    program VARCHAR(20) NOT NULL,
    session_type VARCHAR(20) DEFAULT 'theory' CHECK (session_type IN ('theory', 'practical', 'tutorial')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- NEP compliance tracking table
CREATE TABLE IF NOT EXISTS nep_compliance (
    compliance_id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(20) NOT NULL REFERENCES students(student_id),
    semester INTEGER NOT NULL,
    total_credits INTEGER NOT NULL DEFAULT 0,
    major_credits INTEGER NOT NULL DEFAULT 0,
    minor_credits INTEGER NOT NULL DEFAULT 0,
    skill_credits INTEGER NOT NULL DEFAULT 0,
    value_added_credits INTEGER NOT NULL DEFAULT 0,
    project_credits INTEGER NOT NULL DEFAULT 0,
    internship_credits INTEGER NOT NULL DEFAULT 0,
    is_compliant BOOLEAN DEFAULT FALSE,
    compliance_issues TEXT[], -- Array of compliance issue descriptions
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Timetable generation logs table
CREATE TABLE IF NOT EXISTS timetable_generations (
    generation_id VARCHAR(50) PRIMARY KEY,
    program VARCHAR(20) NOT NULL,
    semester INTEGER NOT NULL,
    academic_year VARCHAR(10) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'generating', 'completed', 'failed')),
    conflicts JSONB, -- JSON array of conflict objects
    nep_compliance JSONB, -- JSON object with compliance details
    parameters JSONB, -- JSON object with generation parameters
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_students_program_semester ON students(program, semester);
CREATE INDEX IF NOT EXISTS idx_faculty_department ON faculty(department);
CREATE INDEX IF NOT EXISTS idx_courses_category ON courses(category);
CREATE INDEX IF NOT EXISTS idx_timetable_program_semester ON timetable(program, semester);
CREATE INDEX IF NOT EXISTS idx_timetable_time_slot ON timetable USING GIN (time_slot);
