const API_URL = 'http://localhost:3000/api';

// --- Page Switching ---
function showPage(page) {
  document.getElementById('semestersPage').classList.add('hidden');
  document.getElementById('coursesPage').classList.add('hidden');

  if (page === 'semesters') {
    document.getElementById('semestersPage').classList.remove('hidden');
    loadSemesters();
  }
  if (page === 'courses') {
    document.getElementById('coursesPage').classList.remove('hidden');
    loadSemestersIntoDropdown();
    loadCourses();
  }
}

// --- Error-safe fetch ---
async function safeFetch(url, options = {}) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    return await res.json();
  } catch (err) {
    alert(`Error: ${err.message}`);
    return [];
  }
}

// --- Semesters CRUD ---
async function loadSemesters() {
  const data = await safeFetch(`${API_URL}/semesters`);
  const list = document.getElementById('semesterList');
  list.innerHTML = '';
  data.forEach(s => {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = s.semester;

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.classList.add('edit-btn');
    editBtn.onclick = () => makeEditable(span, async (newVal) => {
      await fetch(`${API_URL}/semesters/${s.id}`, {
        method: 'PUT',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ semester: newVal })
      });
      loadSemesters();
    });

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.onclick = async () => {
      await fetch(`${API_URL}/semesters/${s.id}`, { method: 'DELETE' });
      loadSemesters();
    };

    li.appendChild(span);
    li.appendChild(editBtn);
    li.appendChild(delBtn);
    list.appendChild(li);
  });
}

async function addSemester() {
  const name = document.getElementById('semesterInput').value;
  if (!name) return alert('Enter a semester name');
  await fetch(`${API_URL}/semesters`, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ semester: name })
  });
  document.getElementById('semesterInput').value = '';
  loadSemesters();
}

// --- Courses CRUD ---
async function loadCourses() {
  const data = await safeFetch(`${API_URL}/courses`);
  const list = document.getElementById('courseList');
  list.innerHTML = '';
  data.forEach(c => {
    const li = document.createElement('li');

    // Create spans for each line
    const courseSpan = document.createElement('span');
    courseSpan.textContent = `${c.id} - ${c.name}`;
    const creditsSpan = document.createElement('span');
    creditsSpan.textContent = `Credits: ${c.credits}`;
    const semesterSpan = document.createElement('span');
    // Extract just the number or name, removing extra "Semester" if present
    let semesterValue = c.semester_name || c.semester || '';
    if (semesterValue.toLowerCase().startsWith('semester ')) {
      semesterValue = semesterValue.replace('Semester ', '').replace('semester ', '');
    }
    semesterSpan.textContent = `Semester: ${semesterValue}`;

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.classList.add('edit-btn');
    editBtn.onclick = () => makeEditable(courseSpan, async (newVal) => {
      const [name, credits, semester_id] = newVal.split(',');
      await fetch(`${API_URL}/courses/${c.id}`, {
        method: 'PUT',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({
          name: name.trim(),
          credits: parseInt(credits),
          semester_id: parseInt(semester_id)
        })
      });
      loadCourses();
    }, "Format: name,credits,semester_id");

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.onclick = async () => {
      await fetch(`${API_URL}/courses/${c.id}`, { method: 'DELETE' });
      loadCourses();
    };

    // Append content
    li.appendChild(courseSpan);
    li.appendChild(creditsSpan);
    li.appendChild(semesterSpan);
    li.appendChild(document.createElement('br')); // Line break before buttons
    li.appendChild(editBtn);
    li.appendChild(document.createTextNode(' ')); // Space between buttons
    li.appendChild(delBtn);

    list.appendChild(li);
  });
}

async function addCourse() {
  const id = document.getElementById('courseId').value;
  const name = document.getElementById('courseName').value;
  const credits = document.getElementById('courseCredits').value;
  const semester_id = document.getElementById('courseSemester').value;

  if (!id || !name || !credits || !semester_id) return alert('Fill all fields');

  await fetch(`${API_URL}/courses`, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({
      id, name,
      credits: parseInt(credits),
      semester_id: parseInt(semester_id)
    })
  });

  document.getElementById('courseId').value = '';
  document.getElementById('courseName').value = '';
  document.getElementById('courseCredits').value = '';
  document.getElementById('courseSemester').value = '';
  loadCourses();
}

// --- Dropdown Loader ---
async function loadSemestersIntoDropdown() {
  const data = await safeFetch(`${API_URL}/semesters`);
  const dropdown = document.getElementById('courseSemester');
  dropdown.innerHTML = '<option value="">Select Semester</option>';
  data.forEach(s => {
    const option = document.createElement('option');
    option.value = s.id;
    // Ensure dropdown shows only the semester number or name
    let semesterDisplay = s.semester;
    if (semesterDisplay.toLowerCase().startsWith('semester ')) {
      semesterDisplay = semesterDisplay.replace('Semester ', '').replace('semester ', '');
    }
    option.textContent = semesterDisplay;
    dropdown.appendChild(option);
  });
}

// --- Editable helper ---
function makeEditable(span, callback, placeholder="Enter new value") {
  const input = document.createElement('input');
  input.type = 'text';
  input.value = span.textContent;
  input.classList.add('editable');
  span.replaceWith(input);
  input.focus();

  input.addEventListener('blur', async () => {
    if (input.value && input.value !== span.textContent) {
      await callback(input.value);
    }
  });
}

// --- Default load ---
showPage('semesters');