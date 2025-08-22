// --- Modal Functions ---
window.openModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
    }
};

window.closeModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
};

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
        if (students.some(s => s.id === studentData.id)) {
            alert('Error: Student ID already exists!');
            return null;
        }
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
    const table = document.getElementById('studentTable');
    if (!table) return;
    
    // Make sure we have a tbody
    let studentTable = table.querySelector('tbody');
    if (!studentTable) {
        studentTable = document.createElement('tbody');
        table.appendChild(studentTable);
    }
    
    // Clear existing table content
    studentTable.innerHTML = '';
    
    // Get students list (filtered or all)
    const students = studentList || studentDB.getAllStudents();
    
    // Show "No students found" message if list is empty
    if (students.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="6" class="text-center">No students found</td>';
        studentTable.appendChild(row);
        return;
    }
    
    // Create rows for each student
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
    document.getElementById('studentId').readOnly = true; // Make ID read-only when editing
    document.getElementById('firstName').value = s.firstName || '';
    document.getElementById('lastName').value = s.lastName || '';
    document.getElementById('program').value = s.program || '';
    document.getElementById('year').value = s.year || '';
    document.getElementById('email').value = s.email || '';
    document.getElementById('phone').value = s.phone || '';
    document.getElementById('dob').value = s.dob || '';
    document.getElementById('address').value = s.address || '';
    
    // Change the button text to indicate update
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
        submitBtn.textContent = 'Update Student';
    }
    
    openModal('addStudentModal');
};

window.deleteStudent = function(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        if (studentDB.deleteStudent(id)) {
            updateStudentTable();
            alert('Student deleted successfully!');
        }
    }
};

function applyFilters() {
    const searchTerm = document.getElementById('studentSearch').value.toLowerCase();
    const programFilter = document.getElementById('programFilter').value;
    const yearFilter = document.getElementById('yearFilter').value;
    
    const students = studentDB.getAllStudents();
    
    const filtered = students.filter(s => {
        // Search term filter
        const matchesSearch = 
            (s.firstName + ' ' + s.lastName).toLowerCase().includes(searchTerm) ||
            s.id.toLowerCase().includes(searchTerm) ||
            (s.email || '').toLowerCase().includes(searchTerm);
        
        // Program filter
        const matchesProgram = !programFilter || s.program === programFilter;
        
        // Year filter
        const matchesYear = !yearFilter || s.year === yearFilter;
        
        return matchesSearch && matchesProgram && matchesYear;
    });
    
    updateStudentTable(filtered);
}

document.addEventListener('DOMContentLoaded', function() {
    // Initialize student database
    studentDB.init();
    
    // Update the student table on page load
    updateStudentTable();

    // Modal open for create student: clear form and remove editId
    document.querySelectorAll('[data-modal="addStudentModal"]').forEach(button => {
        button.addEventListener('click', function() {
            const form = document.getElementById('addStudentForm');
            form.reset();
            
            // Clear edit mode
            delete form.dataset.editId;
            document.getElementById('studentId').readOnly = false;
            
            // Reset button text
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.textContent = 'Create Student';
            }
            
            openModal('addStudentModal');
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
                } else {
                    alert('Failed to update student.');
                    return;
                }
            } else {
                const newStudent = studentDB.addStudent(student);
                if (newStudent) {
                    alert('Student created successfully!');
                } else {
                    return; // Exit if add failed
                }
            }
            
            // Reset the form
            addStudentForm.reset();
            
            // Update the table and close modal
            updateStudentTable();
            closeModal('addStudentModal');
        });
    }

    // Search functionality with filters
    const searchInput = document.getElementById('studentSearch');
    if (searchInput) {
        searchInput.addEventListener('keyup', function() {
            applyFilters();
        });
    }
    
    // Program filter change
    const programFilter = document.getElementById('programFilter');
    if (programFilter) {
        programFilter.addEventListener('change', function() {
            applyFilters();
        });
    }
    
    // Year filter change
    const yearFilter = document.getElementById('yearFilter');
    if (yearFilter) {
        yearFilter.addEventListener('change', function() {
            applyFilters();
        });
    }
    
    // Search button click
    const searchBtn = document.getElementById('searchStudentsBtn');
    if (searchBtn) {
        searchBtn.addEventListener('click', function() {
            applyFilters();
        });
    }
    
    // Assign courses form handlers
    const assignCourseForm = document.getElementById('assignCourseForm');
    if (assignCourseForm) {
        // Populate the student select dropdown
        const studentSelect = document.getElementById('studentSelect');
        if (studentSelect) {
            studentSelect.innerHTML = '<option value="">Select Student</option>';
            const students = studentDB.getAllStudents();
            students.forEach(s => {
                const option = document.createElement('option');
                option.value = s.id;
                option.textContent = `${s.id} - ${s.firstName} ${s.lastName}`;
                studentSelect.appendChild(option);
            });
        }
        
        // Form submission
        assignCourseForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Course assignment functionality is not implemented yet.');
            closeModal('assignCourseModal');
        });
    }
});