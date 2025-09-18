-- Sample data insertion for EduAladdin system testing

-- Insert sample students
INSERT INTO students (student_id, name, program, semester, academic_year, major, minor, skill_courses, value_added_courses, enrolled_credits, has_internship) VALUES
('ST001', 'Rahul Sharma', 'B.Ed', 3, '2024-25', 'Teacher Education', 'Educational Technology', ARRAY['Pedagogy', 'Digital Tools'], ARRAY['Communication Skills', 'Ethics'], 20, FALSE),
('ST002', 'Priya Patel', 'M.Ed', 2, '2024-25', 'Educational Research', 'Psychology', ARRAY['Quantitative Methods', 'Academic Writing'], ARRAY['Leadership Skills'], 18, FALSE),
('ST003', 'Arjun Singh', 'FYUP', 4, '2024-25', 'Computer Science', 'Economics', ARRAY['Financial Modeling', 'E-commerce'], ARRAY['Business Ethics', 'Entrepreneurship'], 22, TRUE),
('ST004', 'Sneha Gupta', 'ITEP', 5, '2024-25', 'Integrated Teacher Education', 'Inclusive Education', ARRAY['Teaching Practice'], ARRAY['Innovation Management'], 24, TRUE);

-- Insert sample faculty
INSERT INTO faculty (faculty_id, name, department, subjects, expertise_tags, max_weekly_hours, available_slots, preferred_mode) VALUES
('FAC001', 'Dr. Amit Kumar', 'Computer Science', ARRAY['Data Structures', 'Algorithms', 'Database Systems'], ARRAY['Programming', 'Database', 'Theory'], 18, '[{"day": "Monday", "start_time": "09:00", "end_time": "17:00", "duration": 480}, {"day": "Tuesday", "start_time": "09:00", "end_time": "17:00", "duration": 480}]', 'all'),
('FAC002', 'Prof. Sunita Verma', 'Information Technology', ARRAY['Web Technologies', 'Software Engineering', 'Project Management'], ARRAY['Web Development', 'Project Management'], 16, '[{"day": "Wednesday", "start_time": "09:00", "end_time": "17:00", "duration": 480}, {"day": "Thursday", "start_time": "09:00", "end_time": "17:00", "duration": 480}]', 'theory'),
('FAC003', 'Dr. Rajesh Agarwal', 'Commerce', ARRAY['Financial Accounting', 'Business Statistics', 'Economics'], ARRAY['Finance', 'Statistics', 'Economics'], 20, '[{"day": "Monday", "start_time": "10:00", "end_time": "16:00", "duration": 360}, {"day": "Friday", "start_time": "09:00", "end_time": "17:00", "duration": 480}]', 'theory'),
('FAC004', 'Ms. Kavya Reddy', 'Computer Applications', ARRAY['Programming in C++', 'Data Science', 'Machine Learning'], ARRAY['Programming', 'AI/ML', 'Data Science'], 18, '[{"day": "Tuesday", "start_time": "09:00", "end_time": "17:00", "duration": 480}, {"day": "Thursday", "start_time": "09:00", "end_time": "17:00", "duration": 480}]', 'lab');

-- Insert sample courses
INSERT INTO courses (course_code, title, credits, theory_credits, practical_credits, category, duration_hours_per_week, preferred_room_type, max_class_size, prerequisites) VALUES
('CS301', 'Data Structures and Algorithms', 4, 3, 1, 'Major', 4, 'classroom', 60, ARRAY['CS201']),
('CS302', 'Database Management Systems', 4, 3, 1, 'Major', 4, 'lab', 30, ARRAY['CS201']),
('BA201', 'Business Analytics Fundamentals', 3, 2, 1, 'Minor', 3, 'lab', 30, NULL),
('IT401', 'Web Technologies', 4, 2, 2, 'Major', 4, 'lab', 25, ARRAY['IT301']),
('COM301', 'Financial Accounting', 3, 3, 0, 'Major', 3, 'classroom', 50, ARRAY['COM201']),
('SK101', 'Python Programming', 2, 1, 1, 'Skill', 2, 'lab', 20, NULL),
('VA101', 'Communication Skills', 2, 2, 0, 'Value-Added', 2, 'seminar', 40, NULL),
('ML401', 'Machine Learning', 4, 3, 1, 'Minor', 4, 'lab', 25, ARRAY['CS301', 'MATH301']);

-- Insert sample rooms
INSERT INTO rooms (room_id, name, capacity, type, resources, available_slots) VALUES
('R101', 'Computer Lab 1', 30, 'lab', ARRAY['Computers', 'Projector', 'Whiteboard', 'AC'], '[{"day": "Monday", "start_time": "09:00", "end_time": "17:00", "duration": 480}, {"day": "Tuesday", "start_time": "09:00", "end_time": "17:00", "duration": 480}]'),
('R102', 'Computer Lab 2', 25, 'lab', ARRAY['Computers', 'Projector', 'Whiteboard', 'AC'], '[{"day": "Wednesday", "start_time": "09:00", "end_time": "17:00", "duration": 480}, {"day": "Thursday", "start_time": "09:00", "end_time": "17:00", "duration": 480}]'),
('R201', 'Lecture Hall A', 80, 'classroom', ARRAY['Projector', 'Audio System', 'Whiteboard'], '[{"day": "Monday", "start_time": "09:00", "end_time": "17:00", "duration": 480}, {"day": "Wednesday", "start_time": "09:00", "end_time": "17:00", "duration": 480}]'),
('R202', 'Lecture Hall B', 60, 'classroom', ARRAY['Projector', 'Whiteboard'], '[{"day": "Tuesday", "start_time": "09:00", "end_time": "17:00", "duration": 480}, {"day": "Thursday", "start_time": "09:00", "end_time": "17:00", "duration": 480}]'),
('R301', 'Seminar Room 1', 40, 'seminar', ARRAY['Projector', 'Round Tables', 'Whiteboard'], '[{"day": "Friday", "start_time": "09:00", "end_time": "17:00", "duration": 480}]'),
('AUD1', 'Main Auditorium', 200, 'auditorium', ARRAY['Audio System', 'Projector', 'Stage', 'AC'], '[{"day": "Saturday", "start_time": "09:00", "end_time": "17:00", "duration": 480}]');

-- Insert sample NEP compliance records
INSERT INTO nep_compliance (compliance_id, student_id, semester, total_credits, major_credits, minor_credits, skill_credits, value_added_credits, project_credits, internship_credits, is_compliant, compliance_issues) VALUES
('COMP001', 'ST001', 3, 20, 12, 3, 2, 2, 0, 0, TRUE, ARRAY[]::TEXT[]),
('COMP002', 'ST002', 2, 18, 10, 3, 2, 2, 0, 0, TRUE, ARRAY[]::TEXT[]),
('COMP003', 'ST003', 4, 22, 14, 3, 2, 2, 0, 1, TRUE, ARRAY[]::TEXT[]),
('COMP004', 'ST004', 5, 24, 16, 4, 2, 2, 0, 0, FALSE, ARRAY['Missing internship credits for final year']);
