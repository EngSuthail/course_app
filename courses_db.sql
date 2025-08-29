CREATE TABLE semesters (
    id SERIAL PRIMARY KEY,
    semester VARCHAR(50) NOT NULL
);

CREATE TABLE courses (
    id VARCHAR(10) PRIMARY KEY,   -- course code e.g. CO221
    name VARCHAR(255) NOT NULL,   -- course name
    credits INT NOT NULL,         -- number of credits
    semester_id INT REFERENCES semesters(id) ON DELETE CASCADE
);

INSERT INTO semesters (semester) VALUES
('Semester 3'),
('Semester 4'),
('Short Semester'),
('Semester 5'),
('Semester 6'),
('Semester 7'),
('Semester 8'),
('General Electives'),
('Technical Electives');

INSERT INTO courses (id, name, credits, semester_id) VALUES
('CO221', 'Digital Design', 3, 1),
('CO222', 'Programming Methodology', 3, 1),
('CO223', 'Computer Communication Networks I', 3, 1),
('EE282', 'Network Analysis for Computer Engineering', 3, 1),
('EM211', 'Ordinary Differential Equations', 3, 1),
('EM213', 'Probability & Statistics', 3, 1),
('EM214', 'Discrete Mathematics', 3, 1),

('CO224', 'Computer Architecture', 3, 2),
('CO225', 'Software Construction', 3, 2),
('CO226', 'Database Systems', 3, 2),
('EE285', 'Electronics I', 3, 2),
('EM212', 'Calculus II', 3, 2),
('EM215', 'Numerical Methods', 3, 2),

('CO227', 'Computer Engineering Project', 2, 3),

('CO321', 'Embedded Systems', 3, 4),
('CO322', 'Data Structures and Algorithms', 3, 4),
('CO323', 'Computer Communication Networks II', 3, 4),
('CO324', 'Network and Web Application Design', 3, 4),
('CO325', 'Computer and Network Security', 3, 4),
('EE386', 'Electronics II', 3, 4);

