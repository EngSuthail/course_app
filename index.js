const express = require('express');
const { Pool } = require('pg');
const Joi = require('joi');

const cors = require('cors');



const app = express();
app.use(express.json());
app.use(cors());

// --- PostgreSQL Connection ---
const pool = new Pool({
  user: 'postgres',        // change if needed
  host: 'localhost',
  database: 'course_db',  // change if needed
  password: 'suthailpost', // change if needed
  port: 5432,
});

// --- Error Handling Function ---
function sendError(res, status, message) {
  res.status(status).json({ error: message });
}

// --- Validation Functions ---
function validateCourse(course) {
  const schema = Joi.object({
    id: Joi.string().alphanum().min(3).max(10).required(),
    name: Joi.string().min(3).required(),
    credits: Joi.number().integer().min(1).max(6).required(),
    semester_id: Joi.number().integer().required()
  });
  return schema.validate(course);
}

function validateSemester(semester) {
  const schema = Joi.object({
    semester: Joi.string().min(3).max(50).required()
  });
  return schema.validate(semester);
}

// --- Routes ---

// 1. Get all semesters
app.get('/api/semesters', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM semesters ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    sendError(res, 500, 'Server error');
  }
});

// 2. Create a new semester
app.post('/api/semesters', async (req, res) => {
  const { error } = validateSemester(req.body);
  if (error) return sendError(res, 400, error.details[0].message);

  try {
    const { semester } = req.body;
    const result = await pool.query(
      'INSERT INTO semesters (semester) VALUES ($1) RETURNING *',
      [semester]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    sendError(res, 500, 'Server error');
  }
});

// 3. Update a semester
app.put('/api/semesters/:id', async (req, res) => {
  const { error } = validateSemester(req.body);
  if (error) return sendError(res, 400, error.details[0].message);

  try {
    const { semester } = req.body;
    const result = await pool.query(
      'UPDATE semesters SET semester = $1 WHERE id = $2 RETURNING *',
      [semester, req.params.id]
    );
    if (result.rows.length === 0) return sendError(res, 404, 'Semester not found');
    res.json(result.rows[0]);
  } catch (err) {
    sendError(res, 500, 'Server error');
  }
});

// 4. Delete a semester
app.delete('/api/semesters/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM semesters WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    if (result.rows.length === 0) return sendError(res, 404, 'Semester not found');
    res.json(result.rows[0]);
  } catch (err) {
    sendError(res, 500, 'Server error');
  }
});

// 5. Get all courses
app.get('/api/courses', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.id, c.name, c.credits, s.semester
       FROM courses c
       JOIN semesters s ON c.semester_id = s.id
       ORDER BY s.id, c.id`
    );
    res.json(result.rows);
  } catch (err) {
    sendError(res, 500, 'Server error');
  }
});

// 6. Get a single course by ID
app.get('/api/courses/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.id, c.name, c.credits, s.semester
       FROM courses c
       JOIN semesters s ON c.semester_id = s.id
       WHERE c.id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0)
      return sendError(res, 404, 'Course not found');
    
    res.json(result.rows[0]);
  } catch (err) {
    sendError(res, 500, 'Server error');
  }
});

// 7. Create a new course
app.post('/api/courses', async (req, res) => {
  const { error } = validateCourse(req.body);
  if (error) return sendError(res, 400, error.details[0].message);

  try {
    const { id, name, credits, semester_id } = req.body;

    // Check if semester_id exists
    const semesterCheck = await pool.query('SELECT * FROM semesters WHERE id = $1', [semester_id]);
    if (semesterCheck.rows.length === 0)
      return sendError(res, 400, 'Invalid semester_id: Semester does not exist');

    // Check for duplicate course ID
    const courseCheck = await pool.query('SELECT * FROM courses WHERE id = $1', [id]);
    if (courseCheck.rows.length > 0)
      return sendError(res, 400, 'Course ID already exists');

    const result = await pool.query(
      `INSERT INTO courses (id, name, credits, semester_id)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [id, name, credits, semester_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    sendError(res, 500, 'Server error');
  }
});

// 8. Update a course
app.put('/api/courses/:id', async (req, res) => {
  const schema = Joi.object({
    name: Joi.string().min(3).required(),
    credits: Joi.number().integer().min(1).max(6).required(),
    semester_id: Joi.number().integer().required()
  });
  const { error } = schema.validate(req.body);
  if (error) return sendError(res, 400, error.details[0].message);

  try {
    const { name, credits, semester_id } = req.body;

    // Check if semester_id exists
    const semesterCheck = await pool.query('SELECT * FROM semesters WHERE id = $1', [semester_id]);
    if (semesterCheck.rows.length === 0)
      return sendError(res, 400, 'Invalid semester_id: Semester does not exist');

    const result = await pool.query(
      `UPDATE courses
       SET name=$1, credits=$2, semester_id=$3
       WHERE id=$4
       RETURNING *`,
      [name, credits, semester_id, req.params.id]
    );

    if (result.rows.length === 0)
      return sendError(res, 404, 'Course not found');

    res.json(result.rows[0]);
  } catch (err) {
    sendError(res, 500, 'Server error');
  }
});

// 9. Delete a course
app.delete('/api/courses/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM courses WHERE id=$1 RETURNING *',
      [req.params.id]
    );

    if (result.rows.length === 0)
      return sendError(res, 404, 'Course not found');

    res.json(result.rows[0]);
  } catch (err) {
    sendError(res, 500, 'Server error');
  }
});

// --- Start Server ---
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on port ${port}...`));