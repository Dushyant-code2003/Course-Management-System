function showTab(tabId) {
    const tabContents = document.querySelectorAll('.tab-content');
    if (tabContents.length === 0) return;

    tabContents.forEach(content => content.style.display = 'none');
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));

    const selectedTab = document.getElementById(tabId);
    const selectedTabButton = document.querySelector(`[data-tab="${tabId}"]`);

    if (selectedTab && selectedTabButton) {
        selectedTab.style.display = 'block';
        selectedTabButton.classList.add('active');
        localStorage.setItem('activeTab', tabId);
    }
}

function populateFacultyDropdown() {
    const facultySelect = document.getElementById('facultySelect');
    if (!facultySelect) return;

    // Keep only the first option
    while (facultySelect.options.length > 1) {
        facultySelect.remove(1);
    }

    facultyDB.getAllFaculty().forEach(f => {
        const option = document.createElement('option');
        option.value = f.id;
        option.textContent = f.name;
        facultySelect.appendChild(option);
    });


    $(facultySelect).select2({
        placeholder: "Search and select faculty...",
        allowClear: true,
        width: '100%'
    });
}

function getAssignedCourses(facultyId) {
    const assignments = JSON.parse(localStorage.getItem('courseAssignments')) || [];
    return assignments.filter(a => a.facultyId === facultyId);
}

function renderAssignedCourses(facultyId) {
    const assignments = getAssignedCourses(facultyId);
    const tbody = document.querySelector('#viewFacultyModal table.data-table tbody');
    if (!tbody) return;

    // Clear previous rows to prevent duplicates
    tbody.innerHTML = '';

    if (assignments.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="3">No courses assigned.</td>';
        tbody.appendChild(row);
        return;
    }

    assignments.forEach(a => {
        const courseInfo = {
            'CSE2709': { name: 'Computer Organization and Architecture', credits: '3.0' },
            'CSE3005': { name: 'Software Engineering', credits: '3.0' },
            'CSE3709': { name: 'Mobile Application Development', credits: '3.0' },
            'PSP2709': { name: 'Design Thinking', credits: '2.0' },
            'CSE2032': { name: 'Machine Learning', credits: '4.0' },
            'CSE4002': { name: 'Advanced Computer Architecture', credits: '4.0' }
        }[a.courseCode] || { name: a.courseCode, credits: '-' };

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${a.courseCode}</td>
            <td>${courseInfo.name}</td>
            <td>${courseInfo.credits}</td>
        `;
        tbody.appendChild(row);
    });
}

// School to Department mapping
const schoolDepartments = {
    SOET: [
        'Computer Science and Engineering (CSE)',
        'Electronics and Communication Engineering (ECE)',
        'Mechanical Engineering (ME)',
        'Civil Engineering (CE)',
        'Electrical Engineering (EE)'
    ],
    SOM: [
        'Bachelor of Business Administration (BBA)',
        'BBA+MBA',
        'Master of Business Administration (MBA)',
        'Bachelor of Commerce (B.Com)'
    ],
    SOL: [
        'Bachelor of Arts and Bachelor of Law (BA LLB)',
        'Bachelor of Business Administration and Bachelor of Law (BBA LLB)'
    ],
    SOLS: [
        'Psychology',
        'Economics',
        'Political Science'
    ]
};

function updateDepartmentOptions() {
    const schoolSelect = document.getElementById('school');
    const departmentSelect = document.getElementById('department');
    if (!schoolSelect || !departmentSelect) return;
    const school = schoolSelect.value;
    departmentSelect.innerHTML = '<option value="">Select Department</option>';
    if (school && schoolDepartments[school]) {
        schoolDepartments[school].forEach(dep => {
            const option = document.createElement('option');
            option.value = dep;
            option.textContent = dep;
            departmentSelect.appendChild(option);
        });
    }
}

document.addEventListener('DOMContentLoaded', function() {
    // Initialize faculty database
    window.facultyDB = {
        init() {
            console.log('Initializing faculty database...');
            if (!localStorage.getItem('faculty')) {
                console.log('Creating new faculty array in localStorage');
                localStorage.setItem('faculty', JSON.stringify([]));
            } else {
                console.log('Existing faculty found in localStorage:', this.getAllFaculty());
            }
        },

        getAllFaculty() {
            return JSON.parse(localStorage.getItem('faculty')) || [];
        },

        getFacultyById(id) {
            return this.getAllFaculty().find(f => f.id === id);
        },

        addFaculty(facultyData) {
            console.log('Adding new faculty:', facultyData);
            const faculty = this.getAllFaculty();
            
            // Check if faculty ID already exists
            if (faculty.some(f => f.id === facultyData.id)) {
                console.log('Faculty ID already exists:', facultyData.id);
                return null;
            }

            faculty.push(facultyData);
            localStorage.setItem('faculty', JSON.stringify(faculty));
            console.log('Faculty added successfully:', facultyData);
            return facultyData;
        },

        updateFaculty(id, facultyData) {
            console.log('Updating faculty:', id, facultyData);
            const faculty = this.getAllFaculty();
            const index = faculty.findIndex(f => f.id === id);
            
            if (index === -1) {
                console.log('Faculty not found:', id);
                return false;
            }

            faculty[index] = { ...faculty[index], ...facultyData };
            localStorage.setItem('faculty', JSON.stringify(faculty));
            console.log('Faculty updated successfully');
            return true;
        },

        deleteFaculty(id) {
            console.log('Deleting faculty:', id);
            const faculty = this.getAllFaculty();
            const filteredFaculty = faculty.filter(f => f.id !== id);
            
            if (filteredFaculty.length === faculty.length) {
                console.log('Faculty not found:', id);
                return false;
            }

            localStorage.setItem('faculty', JSON.stringify(filteredFaculty));
            console.log('Faculty deleted successfully');
            return true;
        },

        assignCourse(assignment) {
            console.log('Assigning course:', assignment);
            const assignments = JSON.parse(localStorage.getItem('courseAssignments')) || [];
            
            // Check if course is already assigned to faculty
            if (assignments.some(a => a.facultyId === assignment.facultyId && a.courseCode === assignment.courseCode)) {
                console.log('Course already assigned to faculty');
                return false;
            }

            assignments.push(assignment);
            localStorage.setItem('courseAssignments', JSON.stringify(assignments));
            console.log('Course assigned successfully');
            return true;
        }
    };

    facultyDB.init();

    const tabs = document.querySelectorAll('.tab');
    if (tabs.length > 0) {
        const activeTab = localStorage.getItem('activeTab') || 'tab1';
        showTab(activeTab);
        tabs.forEach(tab => {
            tab.addEventListener('click', function() {
                showTab(this.getAttribute('data-tab'));
            });
        });
    }

    const currentPage = window.location.pathname.split('/').pop();
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('href') === currentPage || (currentPage === '' && link.getAttribute('href') === 'index.html')) {
            link.classList.add('active');
        }
    });

    document.querySelectorAll('[data-modal]').forEach(button => {
        button.addEventListener('click', function() {
            const modalId = this.getAttribute('data-modal');
            console.log('[DEBUG] Modal button clicked:', modalId);
            openModal(modalId);
        });
    });

    // Close modal when clicking the X
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) closeModal(modal.id);
        });
    });

    // Close modal when clicking outside the modal content
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            closeModal(event.target.id);
        }
    });

    const addFacultyForm = document.getElementById('addFacultyForm');
    if (addFacultyForm) {
        document.querySelectorAll('[data-modal="addFacultyModal"]').forEach(button => {
            button.addEventListener('click', function() {
                const facultyList = facultyDB.getAllFaculty();
                const nextId = 'FAC' + (facultyList.length + 1).toString().padStart(3, '0');
                document.getElementById('facultyId').value = nextId;
                window.openModal('addFacultyModal');
            });
        });

        addFacultyForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = new FormData(addFacultyForm);
            const faculty = {
                id: formData.get('facultyId'),
                school: formData.get('school'),
                department: formData.get('department'),
                name: formData.get('facultyName'),
                designation: formData.get('designation'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                joiningDate: formData.get('joiningDate')
            };

            const editId = this.dataset.editId;
            if (editId) {
                if (facultyDB.updateFaculty(editId, faculty)) {
                    alert('Faculty updated successfully!');
                    this.dataset.editId = '';
                    const submitBtn = this.querySelector('button[type="submit"]');
                    if (submitBtn) submitBtn.textContent = 'Add Faculty';
                }
            } else {
                const newFaculty = facultyDB.addFaculty(faculty);
                if (newFaculty) alert('Faculty created successfully!');
            }

            addFacultyForm.reset();
            closeModal('addFacultyModal');
            updateFacultyTable();
        });
    }

    const assignCourseForm = document.getElementById('assignCourseForm');
    if (assignCourseForm) {
        assignCourseForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const assignment = {
                facultyId: document.getElementById('facultySelect').value,
                courseCode: document.getElementById('courseSelect').value
            };

            if (!assignment.facultyId || !assignment.courseCode) {
                alert('Please select both faculty and course');
                return;
            }

            if (facultyDB.assignCourse(assignment)) {
                alert('Course assigned successfully!');
                closeModal('assignCourseModal');
                assignCourseForm.reset();
                // Reset Select2 dropdowns
                $('#facultySelect').val('').trigger('change');
                $('#courseSelect').val('').trigger('change');
            }
        });
    }

    const searchInput = document.getElementById('facultySearch');
    if (searchInput) {
        searchInput.addEventListener('keyup', function() {
            const searchTerm = this.value.toLowerCase();
            const faculty = facultyDB.getAllFaculty();
            const filteredFaculty = faculty.filter(f => 
                f.name.toLowerCase().includes(searchTerm) ||
                f.department.toLowerCase().includes(searchTerm) ||
                f.designation.toLowerCase().includes(searchTerm) ||
                f.email.toLowerCase().includes(searchTerm) ||
                f.id.toLowerCase().includes(searchTerm)
            );
            updateFacultyTable(filteredFaculty);
        });
    }

    // School/Department dynamic update
    const schoolSelect = document.getElementById('school');
    if (schoolSelect) {
        schoolSelect.addEventListener('change', updateDepartmentOptions);
    }

    updateFacultyTable();
});

// Modal functions
window.openModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        // If it's the assign course modal, populate the dropdowns
        if (modalId === 'assignCourseModal') {
            populateFacultyDropdown();
            populateCourseDropdown();
        }
    }
};

window.closeModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        // Reset form if it exists
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
            // Reset Select2 dropdowns if they exist
            const select2Elements = modal.querySelectorAll('.select2');
            select2Elements.forEach(element => {
                $(element).val('').trigger('change');
            });
        }
        // Force faculty table update if addFacultyModal is closed
        if (modalId === 'addFacultyModal') {
            console.log('[DEBUG] Forcing faculty table update after closing addFacultyModal');
            updateFacultyTable();
        }
    }
};

function updateFacultyTable(facultyList = null) {
    console.log('[DEBUG] updateFacultyTable called');
    const facultyTable = document.querySelector('#facultyTable tbody');
    if (!facultyTable) {
        console.error('[DEBUG] #facultyTable tbody not found in DOM');
        return;
    }

    let faculty = facultyList || facultyDB.getAllFaculty();
    console.log('[DEBUG] Faculty data to render:', faculty);

    // If no faculty exists, add a test faculty member
    if (faculty.length === 0) {
        const testFaculty = {
            id: 'FAC001',
            name: 'Dr. John Doe',
            school: 'SOET',
            department: 'Computer Science and Engineering (CSE)',
            designation: 'Professor',
            email: 'john.doe@example.com',
            phone: '1234567890',
            joiningDate: '2020-01-01'
        };
        facultyDB.addFaculty(testFaculty);
        faculty = [testFaculty];
        console.log('[DEBUG] Added test faculty:', testFaculty);
    }

    facultyTable.innerHTML = '';

    if (faculty.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="8" class="text-center">No faculty members found</td>';
        facultyTable.appendChild(row);
        return;
    }

    faculty.forEach(f => {
        // Get assigned courses for this faculty
        const assignments = getAssignedCourses(f.id);
        const assignedCourses = assignments.length > 0
            ? assignments.map(a => a.courseCode).join(', ')
            : 'None';
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${f.id}</td>
            <td>${f.name}</td>
            <td>${f.school || ''}</td>
            <td>${f.department || ''}</td>
            <td>${f.designation || ''}</td>
            <td>${f.email || ''}</td>
            <td>${assignedCourses}</td>
            <td>
                <button class="btn btn-sm btn-info" onclick="viewFaculty('${f.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-primary" onclick="editFaculty('${f.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteFaculty('${f.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        facultyTable.appendChild(row);
    });
    console.log('[DEBUG] Faculty table updated.');
}

function viewFaculty(id) {
    const faculty = facultyDB.getFacultyById(id);
    if (faculty) {
        document.getElementById('view-facultyId').textContent = faculty.id;
        document.getElementById('view-facultyName').textContent = faculty.name;
        document.getElementById('view-department').textContent = faculty.department;
        document.getElementById('view-designation').textContent = faculty.designation;
        document.getElementById('view-email').textContent = faculty.email;
        document.getElementById('view-phone').textContent = faculty.phone;
        document.getElementById('view-joiningDate').textContent = faculty.joiningDate;
        renderAssignedCourses(faculty.id);
        openModal('viewFacultyModal');
    }
}

function editFaculty(id) {
    const faculty = facultyDB.getFacultyById(id);
    if (faculty) {
        const form = document.getElementById('addFacultyForm');
        form.dataset.editId = id;

        document.getElementById('facultyName').value = faculty.name;
        document.getElementById('school').value = faculty.school || '';
        updateDepartmentOptions();
        document.getElementById('department').value = faculty.department || '';
        document.getElementById('designation').value = faculty.designation;
        document.getElementById('email').value = faculty.email;
        document.getElementById('phone').value = faculty.phone;
        document.getElementById('joiningDate').value = faculty.joiningDate;

        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.textContent = 'Save Changes';

        openModal('addFacultyModal');
    }
}

function deleteFaculty(id) {
    if (confirm('Are you sure you want to delete this faculty member?')) {
        if (facultyDB.deleteFaculty(id)) {
            updateFacultyTable();
        }
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getData(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
}

function handleFormSubmit(formId, dataKey, redirectUrl = null) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', function(event) {
        event.preventDefault();
        
        const formData = new FormData(form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        
        data.id = Date.now();
        data.timestamp = new Date().toISOString();
        
        const existingData = getData(dataKey) || [];
        existingData.push(data);
        
        saveData(dataKey, existingData);
        form.reset();
        alert('Data saved successfully!');
        
        if (redirectUrl) {
            window.location.href = redirectUrl;
        }
    });
}

function deleteItem(dataKey, itemId) {
    const existingData = getData(dataKey) || [];
    const updatedData = existingData.filter(item => item.id !== itemId);
    saveData(dataKey, updatedData);
    location.reload();
}

function setupSearch(inputId, tableId, columns) {
    const searchInput = document.getElementById(inputId);
    if (!searchInput) return;
    
    searchInput.addEventListener('keyup', function() {
        const searchTerm = this.value.toLowerCase();
        const table = document.getElementById(tableId);
        const rows = table.querySelectorAll('tbody tr');
        
        rows.forEach(row => {
            let match = false;
            columns.forEach(colIndex => {
                const cell = row.querySelectorAll('td')[colIndex];
                if (cell && cell.textContent.toLowerCase().includes(searchTerm)) {
                    match = true;
                }
            });
            row.style.display = match ? '' : 'none';
        });
    });
}

// Database initialization
const db = new SQLite.Database('school.db');

// Create tables if they don't exist
db.serialize(() => {
    // Classes table
    db.run(`CREATE TABLE IF NOT EXISTS classes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        batch TEXT NOT NULL,
        branch TEXT NOT NULL,
        class_name TEXT NOT NULL,
        total_students INTEGER DEFAULT 0,
        class_teacher_id TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Subject Teachers table
    db.run(`CREATE TABLE IF NOT EXISTS subject_teachers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        class_id INTEGER,
        subject TEXT NOT NULL,
        teacher_id TEXT NOT NULL,
        FOREIGN KEY (class_id) REFERENCES classes(id)
    )`);

    // Students table
    db.run(`CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        class_id INTEGER,
        enroll_number TEXT NOT NULL,
        FOREIGN KEY (class_id) REFERENCES classes(id)
    )`);
});



const showLoading = (elementId) => {
    const element = document.getElementById(elementId);
    if (element) element.innerHTML = '<div class="loading">Loading...</div>';
};

const showError = (message) => alert('Error: ' + message);
const showSuccess = (message) => alert('Success: ' + message);

function setupSearchableDropdown(searchInputId, selectId) {
    const searchInput = document.getElementById(searchInputId);
    const select = document.getElementById(selectId);
    if (!searchInput || !select) return;

    searchInput.addEventListener('keyup', function() {
        const searchTerm = this.value.toLowerCase();
        const options = select.getElementsByTagName('option');

        for (let i = 1; i < options.length; i++) { // Start from 1 to skip the first "Select" option
            const option = options[i];
            const text = option.textContent.toLowerCase();
            if (text.includes(searchTerm)) {
                option.style.display = '';
            } else {
                option.style.display = 'none';
            }
        }
    });
}

function setupSelectSearch(selectId) {
    const select = document.getElementById(selectId);
    if (!select) return;

    // Create a wrapper div
    const wrapper = document.createElement('div');
    wrapper.style.position = 'relative';
    select.parentNode.insertBefore(wrapper, select);
    wrapper.appendChild(select);

    // Create search input
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.className = 'form-control';
    searchInput.style.marginBottom = '5px';
    searchInput.placeholder = 'Type to search...';
    wrapper.insertBefore(searchInput, select);

    // Add search functionality
    searchInput.addEventListener('keyup', function() {
        const searchTerm = this.value.toLowerCase();
        const options = select.getElementsByTagName('option');

        for (let i = 1; i < options.length; i++) { // Skip first option
            const option = options[i];
            const text = option.textContent.toLowerCase();
            if (text.includes(searchTerm)) {
                option.style.display = '';
            } else {
                option.style.display = 'none';
            }
        }
    });

    
    select.addEventListener('change', function() {
        searchInput.value = '';
        const options = select.getElementsByTagName('option');
        for (let i = 1; i < options.length; i++) {
            options[i].style.display = '';
        }
    });
} 


// Class Management Functions
class ClassManager {
    // Create a new class
    static async createClass(classData) {
        const { batch, branch, className, subjectTeachers, students } = classData;
        
        try {
            const result = await db.run(
                `INSERT INTO classes (batch, branch, class_name)
                 VALUES (?, ?, ?)`,
                [batch, branch, className]
            );
            
            const classId = result.lastID;
            
            // Add subject teachers
            for (const teacher of subjectTeachers) {
                if (teacher.subject && teacher.teacherId) {
                    await this.addSubjectTeacher(classId, teacher.subject, teacher.teacherId);
                }
            }
            
            // Add students
            for (const student of students) {
                if (student.enrollNumber) {
                    await this.addStudent(classId, student.enrollNumber);
                }
            }
            
            return classId;
        } catch (error) {
            console.error('Error creating class:', error);
            throw error;
        }
    }

    // Update an existing class
    static async updateClass(classId, classData) {
        const { batch, branch, className, subjectTeachers, students } = classData;
        
        try {
            await db.run(
                `UPDATE classes 
                 SET batch = ?, branch = ?, class_name = ?
                 WHERE id = ?`,
                [batch, branch, className, classId]
            );
            
            // Update subject teachers
            await db.run('DELETE FROM subject_teachers WHERE class_id = ?', [classId]);
            for (const teacher of subjectTeachers) {
                if (teacher.subject && teacher.teacherId) {
                    await this.addSubjectTeacher(classId, teacher.subject, teacher.teacherId);
                }
            }
            
            // Update students
            await db.run('DELETE FROM students WHERE class_id = ?', [classId]);
            for (const student of students) {
                if (student.enrollNumber) {
                    await this.addStudent(classId, student.enrollNumber);
                }
            }
        } catch (error) {
            console.error('Error updating class:', error);
            throw error;
        }
    }

    // Get class details
    static getClassDetails(classId) {
        return new Promise((resolve, reject) => {
            db.get(
                `SELECT * FROM classes WHERE id = ?`,
                [classId],
                (err, row) => {
                    if (err) reject(err);
                    else resolve(row);
                }
            );
        });
    }

    // Delete a class
    static deleteClass(classId) {
        return new Promise((resolve, reject) => {
            db.run(
                `DELETE FROM classes WHERE id = ?`,
                [classId],
                function(err) {
                    if (err) reject(err);
                    else resolve(this.changes);
                }
            );
        });
    }

    // Get all classes for a batch and school
    static getClassesByBatchAndSchool(batch, school) {
        return new Promise((resolve, reject) => {
            db.all(
                `SELECT * FROM classes WHERE batch = ? AND school = ?`,
                [batch, school],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });
    }

    // Add subject teacher
    static addSubjectTeacher(classId, subject, teacherId) {
        return new Promise((resolve, reject) => {
            db.run(
                `INSERT INTO subject_teachers (class_id, subject, teacher_id)
                 VALUES (?, ?, ?)`,
                [classId, subject, teacherId],
                function(err) {
                    if (err) reject(err);
                    else resolve(this.lastID);
                }
            );
        });
    }

    // Get subject teachers for a class
    static getSubjectTeachers(classId) {
        return new Promise((resolve, reject) => {
            db.all(
                `SELECT * FROM subject_teachers WHERE class_id = ?`,
                [classId],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });
    }

    // Add student
    static addStudent(classId, studentData) {
        return new Promise((resolve, reject) => {
            const { enrollNumber } = studentData;
            
            db.run(
                `INSERT INTO students (class_id, enroll_number)
                 VALUES (?, ?)`,
                [classId, enrollNumber],
                function(err) {
                    if (err) reject(err);
                    else resolve(this.lastID);
                }
            );
        });
    }

    // Get students for a class
    static getStudents(classId) {
        return new Promise((resolve, reject) => {
            db.all(
                `SELECT * FROM students WHERE class_id = ?`,
                [classId],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });
    }

    // Get all faculty
    static async getFaculty() {
        try {
            const faculty = await db.all('SELECT * FROM faculty');
            return faculty;
        } catch (error) {
            console.error('Error getting faculty:', error);
            throw error;
        }
    }

    // Get all courses
    static async getCourses() {
        try {
            const courses = await db.all('SELECT * FROM courses');
            return courses;
        } catch (error) {
            console.error('Error getting courses:', error);
            throw error;
        }
    }
}

// LocalStorage Cache Management
class ClassCache {
    static getCachedClasses() {
        const cached = localStorage.getItem('classes');
        return cached ? JSON.parse(cached) : null;
    }

    static setCachedClasses(classes) {
        localStorage.setItem('classes', JSON.stringify(classes));
    }

    static clearCache() {
        localStorage.removeItem('classes');
    }

    static getDraftClass() {
        const draft = localStorage.getItem('classDraft');
        return draft ? JSON.parse(draft) : null;
    }

    static setDraftClass(classData) {
        localStorage.setItem('classDraft', JSON.stringify(classData));
    }

    static clearDraft() {
        localStorage.removeItem('classDraft');
    }
}

// Export the classes for use in other files
window.ClassManager = ClassManager;
window.ClassCache = ClassCache;

// Event Handlers and UI Updates
document.addEventListener('DOMContentLoaded', () => {
    // Initialize UI elements
    const batchSelect = document.getElementById('batchSelect');
    const schoolSelect = document.getElementById('schoolSelect');
    const classSelect = document.getElementById('classSelect');
    const createClassBtn = document.getElementById('createClassBtn');
    const deleteClassBtn = document.getElementById('deleteClassBtn');
    const editClassBtn = document.getElementById('editClassBtn');
    const facultySelect = document.getElementById('modalFaculty');
    const courseSelect = document.getElementById('modalCourse');

    // Load initial data
    loadBatches();
    loadSchools();
    loadFaculty();
    loadCourses();

    // Event Listeners
    batchSelect.addEventListener('change', handleBatchChange);
    schoolSelect.addEventListener('change', handleSchoolChange);
    classSelect.addEventListener('change', handleClassChange);
    createClassBtn.addEventListener('click', showCreateClassModal);
    deleteClassBtn.addEventListener('click', handleDeleteClass);
    editClassBtn.addEventListener('click', showEditClassModal);

    // Load cached data if available
    const cachedClasses = ClassCache.getCachedClasses();
    if (cachedClasses) {
        updateClassSelect(cachedClasses);
    }
});

// Load batches from database
async function loadBatches() {
    try {
        const batches = await ClassManager.getBatches();
        const batchSelect = document.getElementById('batchSelect');
        batchSelect.innerHTML = '<option value="">Select Batch</option>';
        batches.forEach(batch => {
            const option = document.createElement('option');
            option.value = batch;
            option.textContent = batch;
            batchSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading batches:', error);
        showError('Failed to load batches');
    }
}

// Load schools from database
async function loadSchools() {
    try {
        const schools = await ClassManager.getSchools();
        const schoolSelect = document.getElementById('schoolSelect');
        schoolSelect.innerHTML = '<option value="">Select School</option>';
        schools.forEach(school => {
            const option = document.createElement('option');
            option.value = school;
            option.textContent = school;
            schoolSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading schools:', error);
        showError('Failed to load schools');
    }
}

// Load faculty from database
async function loadFaculty() {
    try {
        const faculty = await ClassManager.getFaculty();
        const facultySelect = document.getElementById('modalFaculty');
        facultySelect.innerHTML = '<option value="">Select Faculty</option>';
        faculty.forEach(f => {
            const option = document.createElement('option');
            option.value = f.id;
            option.textContent = f.name;
            facultySelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading faculty:', error);
        showError('Failed to load faculty');
    }
}

// Load courses from database
async function loadCourses() {
    try {
        const courses = await ClassManager.getCourses();
        const courseSelect = document.getElementById('modalCourse');
        courseSelect.innerHTML = '<option value="">Select Course</option>';
        courses.forEach(course => {
            const option = document.createElement('option');
            option.value = course.id;
            option.textContent = course.name;
            courseSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading courses:', error);
        showError('Failed to load courses');
    }
}

// Handle batch selection change
async function handleBatchChange() {
    const batch = document.getElementById('batchSelect').value;
    const school = document.getElementById('schoolSelect').value;
    
    if (batch && school) {
        try {
            const classes = await ClassManager.getClassesByBatchAndSchool(batch, school);
            ClassCache.setCachedClasses(classes);
            updateClassSelect(classes);
        } catch (error) {
            console.error('Error loading classes:', error);
            showError('Failed to load classes');
        }
    }
}

// Handle school selection change
async function handleSchoolChange() {
    const batch = document.getElementById('batchSelect').value;
    const school = document.getElementById('schoolSelect').value;
    
    if (batch && school) {
        try {
            const classes = await ClassManager.getClassesByBatchAndSchool(batch, school);
            ClassCache.setCachedClasses(classes);
            updateClassSelect(classes);
        } catch (error) {
            console.error('Error loading classes:', error);
            showError('Failed to load classes');
        }
    }
}

// Update class selection dropdown
function updateClassSelect(classes) {
    const classSelect = document.getElementById('classSelect');
    classSelect.innerHTML = '<option value="">Select Class</option>';
    
    classes.forEach(cls => {
        const option = document.createElement('option');
        option.value = cls.id;
        option.textContent = cls.class_name;
        classSelect.appendChild(option);
    });
}

// Handle class selection change
async function handleClassChange() {
    const classId = document.getElementById('classSelect').value;
    if (classId) {
        try {
            const classDetails = await ClassManager.getClassDetails(classId);
            const subjectTeachers = await ClassManager.getSubjectTeachers(classId);
            const students = await ClassManager.getStudents(classId);
            
            updateClassDetails(classDetails, subjectTeachers, students);
        } catch (error) {
            console.error('Error loading class details:', error);
            showError('Failed to load class details');
        }
    } else {
        hideClassDetails();
    }
}

// Update class details display
function updateClassDetails(classDetails, subjectTeachers, students) {
    const detailsCard = document.getElementById('classDetailsCard');
    detailsCard.style.display = 'block';

    // Update basic information
    document.getElementById('batchInfo').textContent = classDetails.batch;
    document.getElementById('schoolInfo').textContent = classDetails.school;
    document.getElementById('totalStudentsInfo').textContent = classDetails.total_students;

    // Update subject teachers
    const teachersList = document.getElementById('subjectTeachersList');
    teachersList.innerHTML = '';
    subjectTeachers.forEach(teacher => {
        const li = document.createElement('li');
        li.textContent = `${teacher.subject}: ${teacher.teacher_id}`;
        teachersList.appendChild(li);
    });

    // Update students
    const studentsList = document.getElementById('studentsList');
    studentsList.innerHTML = '';
    students.forEach(student => {
        const li = document.createElement('li');
        li.textContent = `${student.enroll_number}: ${student.name}`;
        studentsList.appendChild(li);
    });
}

// Hide class details
function hideClassDetails() {
    const detailsCard = document.getElementById('classDetailsCard');
    detailsCard.style.display = 'none';
}

// Show create class modal
function showCreateClassModal() {
    const modal = document.getElementById('createClassModal');
    modal.style.display = 'block';
    
    // Load draft if exists
    const draft = ClassCache.getDraftClass();
    if (draft) {
        document.getElementById('modalClassName').value = draft.className || '';
    }
}

// Handle create class form submission
async function handleCreateClass(event) {
    event.preventDefault();
    
    const formData = {
        batch: document.getElementById('modalBatch').value,
        school: document.getElementById('modalSchool').value,
        className: document.getElementById('modalClassName').value,
        faculty: document.getElementById('modalFaculty').value,
        course: document.getElementById('modalCourse').value,
        subjectTeachers: Array.from(document.querySelectorAll('.subject-teacher-row')).map(row => ({
            subject: row.querySelector('.subject-select').value,
            teacherId: row.querySelector('.teacher-select').value
        })),
        students: Array.from(document.querySelectorAll('.student-row')).map(row => ({
            enrollNumber: row.querySelector('.student-inputs input').value
        }))
    };

    try {
        const classId = await ClassManager.createClass(formData);
        ClassCache.clearCache();
        handleBatchChange();
        hideModal('createClassModal');
        showSuccess('Class created successfully');
    } catch (error) {
        console.error('Error creating class:', error);
        showError('Failed to create class');
    }
}

// Show edit class modal
async function showEditClassModal() {
    const classId = document.getElementById('classSelect').value;
    if (!classId) return;

    try {
        const classDetails = await ClassManager.getClassDetails(classId);
        const subjectTeachers = await ClassManager.getSubjectTeachers(classId);
        const students = await ClassManager.getStudents(classId);

        const modal = document.getElementById('editClassModal');
        modal.style.display = 'block';

        // Populate form with class details
        document.getElementById('editClassName').value = classDetails.class_name;
        document.getElementById('editClassTeacher').value = classDetails.class_teacher_id;

        // Populate subject teachers
        const teachersContainer = document.getElementById('editSubjectTeachersContainer');
        teachersContainer.innerHTML = '';
        subjectTeachers.forEach(teacher => {
            addSubjectTeacherRow(teachersContainer, teacher.subject, teacher.teacher_id);
        });

        // Populate students
        const studentsContainer = document.getElementById('editStudentsContainer');
        studentsContainer.innerHTML = '';
        students.forEach(student => {
            addStudentRow(studentsContainer, student.enroll_number, student.name, student.email, student.phone);
        });
    } catch (error) {
        console.error('Error loading class details for edit:', error);
        showError('Failed to load class details');
    }
}

// Handle edit class form submission
async function handleEditClass(event) {
    event.preventDefault();
    
    const classId = document.getElementById('classSelect').value;
    const formData = {
        batch: document.getElementById('modalBatch').value,
        school: document.getElementById('modalSchool').value,
        className: document.getElementById('modalClassName').value,
        faculty: document.getElementById('modalFaculty').value,
        course: document.getElementById('modalCourse').value,
        subjectTeachers: Array.from(document.querySelectorAll('.subject-teacher-row')).map(row => ({
            subject: row.querySelector('.subject-select').value,
            teacherId: row.querySelector('.teacher-select').value
        })),
        students: Array.from(document.querySelectorAll('.student-row')).map(row => ({
            enrollNumber: row.querySelector('.student-inputs input').value
        }))
    };

    try {
        await ClassManager.updateClass(classId, formData);
        ClassCache.clearCache();
        handleClassChange();
        hideModal('editClassModal');
        showSuccess('Class updated successfully');
    } catch (error) {
        console.error('Error updating class:', error);
        showError('Failed to update class');
    }
}

// Handle delete class
async function handleDeleteClass() {
    const classId = document.getElementById('classSelect').value;
    if (!classId) return;

    if (confirm('Are you sure you want to delete this class?')) {
        try {
            await ClassManager.deleteClass(classId);
            ClassCache.clearCache();
            handleBatchChange();
            hideClassDetails();
            showSuccess('Class deleted successfully');
        } catch (error) {
            console.error('Error deleting class:', error);
            showError('Failed to delete class');
        }
    }
}

// Utility functions
function showError(message) {
    // Implement error notification
    alert(message);
}

function showSuccess(message) {
    // Implement success notification
    alert(message);
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'none';
}

// Add event listeners for form submissions
document.getElementById('createClassForm').addEventListener('submit', handleCreateClass);
document.getElementById('editClassForm').addEventListener('submit', handleEditClass);

// Initialize database tables
async function initializeDatabase() {
    try {
        // Create classes table
        await db.run(`
            CREATE TABLE IF NOT EXISTS classes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                batch TEXT NOT NULL,
                branch TEXT NOT NULL,
                class_name TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create subject_teachers table
        await db.run(`
            CREATE TABLE IF NOT EXISTS subject_teachers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                class_id INTEGER NOT NULL,
                subject TEXT NOT NULL,
                teacher_id TEXT NOT NULL,
                FOREIGN KEY (class_id) REFERENCES classes(id)
            )
        `);

        // Create students table
        await db.run(`
            CREATE TABLE IF NOT EXISTS students (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                class_id INTEGER NOT NULL,
                enroll_number TEXT NOT NULL,
                FOREIGN KEY (class_id) REFERENCES classes(id)
            )
        `);
    } catch (error) {
        console.error('Error initializing database:', error);
        throw error;
    }
}

// Initialize database when the page loads
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await initializeDatabase();
    } catch (error) {
        console.error('Error during initialization:', error);
        showError('Failed to initialize application');
    }
});

// --- Student Management Logic ---
window.studentDB = {
    init() {
        if (!localStorage.getItem('students')) {
            localStorage.setItem('students', JSON.stringify([]));
        }
    },
    getAllStudents() {
        return JSON.parse(localStorage.getItem('students')) || [];
    },
    getStudentById(id) {
        return this.getAllStudents().find(s => s.id === id);
    },
    addStudent(studentData) {
        const students = this.getAllStudents();
        if (students.some(s => s.id === studentData.id)) return null;
        students.push(studentData);
        localStorage.setItem('students', JSON.stringify(students));
        return studentData;
    },
    updateStudent(id, studentData) {
        const students = this.getAllStudents();
        const idx = students.findIndex(s => s.id === id);
        if (idx === -1) return false;
        students[idx] = { ...students[idx], ...studentData };
        localStorage.setItem('students', JSON.stringify(students));
        return true;
    },
    deleteStudent(id) {
        const students = this.getAllStudents();
        const filtered = students.filter(s => s.id !== id);
        if (filtered.length === students.length) return false;
        localStorage.setItem('students', JSON.stringify(filtered));
        return true;
    }
};

function updateStudentTable(studentList = null) {
    const studentTable = document.querySelector('#studentTable tbody');
    if (!studentTable) return;
    const students = studentList || studentDB.getAllStudents();
    studentTable.innerHTML = '';
    if (students.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="6" class="text-center">No students found</td>';
        studentTable.appendChild(row);
        return;
    }
    students.forEach(s => {
        const row = document.createElement('tr');
        const fullName = (s.firstName || '') + ' ' + (s.lastName || '');
        row.innerHTML = `
            <td>${s.id}</td>
            <td>${fullName.trim()}</td>
            <td>${s.program || ''}</td>
            <td>${s.year || ''}</td>
            <td>${s.email || ''}</td>
            <td>
                <button class="action-btn" title="View Student" onclick="viewStudent('${s.id}')"><i class="fas fa-eye"></i></button>
                <button class="action-btn" title="Edit Student" onclick="editStudent('${s.id}')"><i class="fas fa-edit"></i></button>
                <button class="action-btn" title="Delete Student" onclick="deleteStudent('${s.id}')"><i class="fas fa-trash"></i></button>
            </td>
        `;
        studentTable.appendChild(row);
    });
}

window.viewStudent = function(id) {
    const s = studentDB.getStudentById(id);
    if (!s) return;
    document.getElementById('view-studentId').textContent = s.id;
    document.getElementById('view-studentName').textContent = (s.firstName || '') + ' ' + (s.lastName || '');
    document.getElementById('view-program').textContent = s.program || '';
    document.getElementById('view-year').textContent = s.year || '';
    document.getElementById('view-email').textContent = s.email || '';
    document.getElementById('view-phone').textContent = s.phone || '';
    document.getElementById('view-dob').textContent = s.dob || '';
    document.getElementById('view-address').textContent = s.address || '';
    openModal('viewStudentModal');
};

window.editStudent = function(id) {
    const s = studentDB.getStudentById(id);
    if (!s) return;
    const form = document.getElementById('addStudentForm');
    form.dataset.editId = id;
    document.getElementById('studentId').value = s.id;
    document.getElementById('firstName').value = s.firstName || '';
    document.getElementById('lastName').value = s.lastName || '';
    document.getElementById('program').value = s.program || '';
    document.getElementById('year').value = s.year || '';
    document.getElementById('email').value = s.email || '';
    document.getElementById('phone').value = s.phone || '';
    document.getElementById('dob').value = s.dob || '';
    document.getElementById('address').value = s.address || '';
    openModal('addStudentModal');
};

window.deleteStudent = function(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        if (studentDB.deleteStudent(id)) {
            updateStudentTable();
        }
    }
};

document.addEventListener('DOMContentLoaded', function() {
    studentDB.init();
    updateStudentTable();
    // Modal open for create student: clear form and remove editId
    document.querySelectorAll('[data-modal="addStudentModal"]').forEach(button => {
        button.addEventListener('click', function() {
            const form = document.getElementById('addStudentForm');
            form.reset();
            delete form.dataset.editId;
        });
    });
    // Add student form submit
    const addStudentForm = document.getElementById('addStudentForm');
    if (addStudentForm) {
        addStudentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = new FormData(addStudentForm);
            const student = {
                id: formData.get('studentId'),
                firstName: formData.get('firstName'),
                lastName: formData.get('lastName'),
                program: formData.get('program'),
                year: formData.get('year'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                dob: formData.get('dob'),
                address: formData.get('address')
            };
            const editId = this.dataset.editId;
            if (editId) {
                if (studentDB.updateStudent(editId, student)) {
                    alert('Student updated successfully!');
                    delete this.dataset.editId;
                }
            } else {
                const newStudent = studentDB.addStudent(student);
                if (newStudent) alert('Student created successfully!');
            }
            addStudentForm.reset();
            closeModal('addStudentModal');
            updateStudentTable();
        });
    }
    // Search functionality
    const searchInput = document.getElementById('studentSearch');
    if (searchInput) {
        searchInput.addEventListener('keyup', function() {
            const searchTerm = this.value.toLowerCase();
            const students = studentDB.getAllStudents();
            const filtered = students.filter(s =>
                (s.firstName + ' ' + s.lastName).toLowerCase().includes(searchTerm) ||
                s.id.toLowerCase().includes(searchTerm) ||
                (s.email || '').toLowerCase().includes(searchTerm)
            );
            updateStudentTable(filtered);
        });
    }
}); 