// Faculty Database Management
window.facultyDB = {
    init() {
        console.log('Initializing faculty database...');
        if (!localStorage.getItem('faculty')) {
            console.log('Creating new faculty array in localStorage');
            localStorage.setItem('faculty', JSON.stringify([]));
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

        faculty[index] = {
            ...faculty[index],
            ...facultyData,
            updatedAt: new Date().toISOString()
        };

        localStorage.setItem('faculty', JSON.stringify(faculty));
        console.log('Faculty updated successfully:', faculty[index]);
        return true;
    },

    deleteFaculty(id) {
        console.log('Deleting faculty:', id);
        const faculty = this.getAllFaculty();
        const index = faculty.findIndex(f => f.id === id);
        
        if (index === -1) {
            console.log('Faculty not found:', id);
            return false;
        }

        faculty.splice(index, 1);
        localStorage.setItem('faculty', JSON.stringify(faculty));
        console.log('Faculty deleted successfully');
        return true;
    },

    assignCourse(assignment) {
        console.log('Assigning course:', assignment);
        const faculty = this.getAllFaculty();
        const index = faculty.findIndex(f => f.id === assignment.facultyId);
        
        if (index === -1) {
            console.log('Faculty not found:', assignment.facultyId);
            return false;
        }

        if (!faculty[index].assignedCourses) {
            faculty[index].assignedCourses = [];
        }

        // Check if course is already assigned
        if (faculty[index].assignedCourses.some(c => c.courseCode === assignment.courseCode)) {
            console.log('Course already assigned to faculty');
            return false;
        }

        faculty[index].assignedCourses.push(assignment);
        localStorage.setItem('faculty', JSON.stringify(faculty));
        console.log('Course assigned successfully');
        return true;
    }
};

// Initialize course database if it doesn't exist
window.courseDB = window.courseDB || {
    init() {
        if (!localStorage.getItem('courses')) {
            console.log('Creating sample courses in localStorage');
            // Add some sample courses
            const sampleCourses = [
                { code: 'CS101', name: 'Introduction to Computer Science' },
                { code: 'CS201', name: 'Data Structures and Algorithms' },
                { code: 'CS301', name: 'Database Systems' },
                { code: 'CS401', name: 'Software Engineering' },
                { code: 'MGT101', name: 'Principles of Management' },
                { code: 'ECO101', name: 'Basic Economics' },
                { code: 'ENG101', name: 'English Composition' },
                { code: 'LAW101', name: 'Introduction to Legal Studies' }
            ];
            localStorage.setItem('courses', JSON.stringify(sampleCourses));
        }
    },
    
    getAllCourses() {
        return JSON.parse(localStorage.getItem('courses')) || [];
    },
    
    getCourseByCode(code) {
        const courses = this.getAllCourses();
        return courses.find(c => c.code === code) || { code: code, name: 'Unknown Course' };
    }
};

// Department options based on school selection
const departmentOptions = {
    'SOET': [
        'Computer Science and Engineering',
        'Electronics and Communication Engineering',
        'Mechanical Engineering',
        'Civil Engineering',
        'Electrical Engineering'
    ],
    'SOM': [
        'Business Administration',
        'Finance',
        'Marketing',
        'Human Resource Management',
        'Operations Management'
    ],
    'SOLS': [
        'English',
        'Psychology',
        'Sociology',
        'Political Science',
        'Economics'
    ],
    'SOL': [
        'Criminal Law',
        'Corporate Law',
        'Constitutional Law',
        'International Law',
        'Civil Law'
    ]
};

// Modal functions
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

// Get assigned courses helper function
function getAssignedCourses(facultyId) {
    const faculty = window.facultyDB.getFacultyById(facultyId);
    return faculty && faculty.assignedCourses ? faculty.assignedCourses : [];
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - Initializing faculty management...');
    
    // Initialize facultyDB and courseDB
    window.facultyDB.init();
    window.courseDB.init();
    
    // Initialize Select2 for dropdowns if jQuery is loaded
    setTimeout(() => {
        if (typeof $ !== 'undefined' && typeof $.fn.select2 !== 'undefined') {
            $('.select2').select2({
                width: '100%'
            });
        } else {
            console.warn('Select2 or jQuery not loaded');
        }
    }, 500);

    // Close modal when clicking close button
    const closeButtons = document.querySelectorAll('.close-btn');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });

    // Update department options when school changes
    const schoolSelect = document.getElementById('school');
    if (schoolSelect) {
        schoolSelect.addEventListener('change', function() {
            const departmentSelect = document.getElementById('department');
            const selectedSchool = this.value;
            
            // Clear current options
            departmentSelect.innerHTML = '<option value="">Select Department</option>';
            
            // Add new options based on selected school
            if (selectedSchool && departmentOptions[selectedSchool]) {
                departmentOptions[selectedSchool].forEach(dept => {
                    const option = document.createElement('option');
                    option.value = dept;
                    option.textContent = dept;
                    departmentSelect.appendChild(option);
                });
            }
        });
    }

    // Initialize create faculty button
    const createFacultyBtn = document.querySelector('[data-modal="addFacultyModal"]');
    if (createFacultyBtn) {
        console.log('Create faculty button found, attaching click handler');
        createFacultyBtn.addEventListener('click', function() {
            // Clear form first
            const form = document.getElementById('addFacultyForm');
            if (form) {
                form.reset();
                delete form.dataset.editId;
            }
            
            // Generate next ID
            const facultyList = window.facultyDB.getAllFaculty();
            const nextId = 'FAC' + (facultyList.length + 1).toString().padStart(3, '0');
            document.getElementById('facultyId').value = nextId;
            
            // Reset submit button text
            const submitButton = form.querySelector('button[type="submit"]');
            if (submitButton) submitButton.textContent = 'Create Teacher';
            
            // Open modal
            window.openModal('addFacultyModal');
        });
    } else {
        console.log('Create faculty button not found!');
    }

    // Handle add/edit faculty form submission
    const addFacultyForm = document.getElementById('addFacultyForm');
    if (addFacultyForm) {
        console.log('Add faculty form found, attaching submit handler');
        addFacultyForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('Add/Edit faculty form submitted');
            
            const formData = new FormData(this);
            const facultyData = {
                id: formData.get('facultyId'),
                name: formData.get('facultyName'),
                school: formData.get('school'),
                department: formData.get('department'),
                designation: formData.get('designation'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                joiningDate: formData.get('joiningDate')
            };
            
            console.log('Form data collected:', facultyData);
            
            const isEditing = this.dataset.editId;
            let result;
            
            if (isEditing) {
                // Update existing faculty
                result = window.facultyDB.updateFaculty(this.dataset.editId, facultyData);
                if (result) {
                    console.log('Faculty updated successfully');
                    alert('Faculty updated successfully!');
                    this.reset();
                    delete this.dataset.editId;
                    updateFacultyTable();
                    window.closeModal('addFacultyModal');
                } else {
                    console.log('Failed to update faculty');
                    alert('Failed to update faculty. Please try again.');
                }
            } else {
                // Add new faculty
                facultyData.createdAt = new Date().toISOString();
                result = window.facultyDB.addFaculty(facultyData);
                if (result) {
                    console.log('Faculty created successfully');
                    alert('Faculty created successfully!');
                    this.reset();
                    updateFacultyTable();
                    window.closeModal('addFacultyModal');
                } else {
                    console.log('Failed to create faculty');
                    alert('Failed to create faculty. Please try again.');
                }
            }
        });
    } else {
        console.log('Add faculty form not found!');
    }

    // Handle assign course form submission
    const assignCourseForm = document.getElementById('assignCourseForm');
    if (assignCourseForm) {
        assignCourseForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const facultyId = document.getElementById('facultySelect').value;
            const courseCode = document.getElementById('courseSelect').value;
            const semester = document.getElementById('semester').value;
            
            if (!facultyId || !courseCode || !semester) {
                alert('Please fill in all fields');
                return;
            }
            
            const assignment = {
                facultyId,
                courseCode,
                semester,
                assignedAt: new Date().toISOString()
            };
            
            if (window.facultyDB.assignCourse(assignment)) {
                alert('Course assigned successfully!');
                window.closeModal('assignCourseModal');
                assignCourseForm.reset();
                if (typeof $ !== 'undefined') {
                    $('#facultySelect').val('').trigger('change');
                    $('#courseSelect').val('').trigger('change');
                }
                updateFacultyTable();
            } else {
                alert('Failed to assign course. Please try again.');
            }
        });
    }

    // Initialize search functionality
    const searchInput = document.getElementById('facultySearch');
    if (searchInput) {
        searchInput.addEventListener('keyup', function() {
            const searchTerm = this.value.toLowerCase();
            const faculty = window.facultyDB.getAllFaculty();
            const filteredFaculty = faculty.filter(f => 
                f.name.toLowerCase().includes(searchTerm) ||
                f.department.toLowerCase().includes(searchTerm) ||
                f.email.toLowerCase().includes(searchTerm) ||
                f.id.toLowerCase().includes(searchTerm)
            );
            updateFacultyTable(filteredFaculty);
        });
    }

    // Set up button for assign course modal
    const assignCourseBtn = document.querySelector('[data-modal="assignCourseModal"]');
    if (assignCourseBtn) {
        assignCourseBtn.addEventListener('click', function() {
            populateFacultyDropdown();
            populateCourseDropdown();
            window.openModal('assignCourseModal');
        });
    }

    // Initial table update
    console.log('Initial table update called');
    updateFacultyTable();
});

// Populate faculty dropdown in assign course modal
function populateFacultyDropdown() {
    const facultySelect = document.getElementById('facultySelect');
    const faculty = window.facultyDB.getAllFaculty();
    
    facultySelect.innerHTML = '<option value="">Search and select faculty...</option>';
    faculty.forEach(f => {
        const option = document.createElement('option');
        option.value = f.id;
        option.textContent = `${f.name} (${f.department})`;
        facultySelect.appendChild(option);
    });
    
    // Refresh Select2 if available
    if (typeof $ !== 'undefined' && typeof $.fn.select2 !== 'undefined') {
        $(facultySelect).trigger('change');
    }
}

// Populate course dropdown in assign course modal
function populateCourseDropdown() {
    const courseSelect = document.getElementById('courseSelect');
    const courses = window.courseDB.getAllCourses();
    
    courseSelect.innerHTML = '<option value="">Search and select course...</option>';
    courses.forEach(course => {
        const option = document.createElement('option');
        option.value = course.code;
        option.textContent = `${course.code} - ${course.name}`;
        courseSelect.appendChild(option);
    });
    
    // Refresh Select2 if available
    if (typeof $ !== 'undefined' && typeof $.fn.select2 !== 'undefined') {
        $(courseSelect).trigger('change');
    }
}

// Update faculty table
function updateFacultyTable(filteredFaculty = null) {
    console.log('Updating faculty table');
    const tbody = document.querySelector('#facultyTable tbody');
    if (!tbody) {
        console.error('Faculty table body not found!');
        return;
    }
    
    const faculty = filteredFaculty || window.facultyDB.getAllFaculty();
    console.log('Faculty list:', faculty);
    
    tbody.innerHTML = '';
    
    if (faculty.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="8" class="text-center">No faculty members found.</td>';
        tbody.appendChild(row);
        return;
    }

    faculty.forEach(f => {
        const assignedCourses = getAssignedCourses(f.id);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${f.id}</td>
            <td>${f.name}</td>
            <td>${f.school}</td>
            <td>${f.department}</td>
            <td>${f.designation}</td>
            <td>${f.email}</td>
            <td>${assignedCourses.length} courses</td>
            <td>
                <button class="action-btn" title="View Details" onclick="window.viewFaculty('${f.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="action-btn" title="Edit Faculty" onclick="window.editFaculty('${f.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn" title="Delete Faculty" onclick="window.deleteFaculty('${f.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// View faculty details
window.viewFaculty = function(id) {
    const faculty = window.facultyDB.getFacultyById(id);
    if (faculty) {
        document.getElementById('view-facultyId').textContent = faculty.id;
        document.getElementById('view-facultyName').textContent = faculty.name;
        document.getElementById('view-school').textContent = faculty.school;
        document.getElementById('view-department').textContent = faculty.department;
        document.getElementById('view-designation').textContent = faculty.designation;
        document.getElementById('view-email').textContent = faculty.email;
        document.getElementById('view-phone').textContent = faculty.phone;
        document.getElementById('view-joiningDate').textContent = new Date(faculty.joiningDate).toLocaleDateString();
        
        // Display assigned courses
        const assignedCourses = getAssignedCourses(id);
        const coursesList = document.getElementById('assignedCoursesList');
        coursesList.innerHTML = '';
        
        if (assignedCourses.length === 0) {
            coursesList.innerHTML = '<p>No courses assigned yet.</p>';
        } else {
            const table = document.createElement('table');
            table.className = 'data-table';
            table.innerHTML = `
                <thead>
                    <tr>
                        <th>Course Code</th>
                        <th>Course Name</th>
                        <th>Semester</th>
                    </tr>
                </thead>
                <tbody>
                    ${assignedCourses.map(assignment => {
                        const course = window.courseDB.getCourseByCode(assignment.courseCode);
                        return `
                            <tr>
                                <td>${course.code}</td>
                                <td>${course.name}</td>
                                <td>Semester ${assignment.semester}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            `;
            coursesList.appendChild(table);
        }
        
        window.openModal('viewFacultyModal');
    }
};

// Edit faculty
window.editFaculty = function(id) {
    const faculty = window.facultyDB.getFacultyById(id);
    if (faculty) {
        const form = document.getElementById('addFacultyForm');
        form.dataset.editId = id;
        
        document.getElementById('facultyId').value = faculty.id;
        document.getElementById('facultyName').value = faculty.name;
        document.getElementById('school').value = faculty.school;
        
        // Trigger change event to populate departments
        document.getElementById('school').dispatchEvent(new Event('change'));
        
        // Wait a moment for department options to populate before setting value
        setTimeout(() => {
            document.getElementById('department').value = faculty.department;
            document.getElementById('designation').value = faculty.designation;
            document.getElementById('email').value = faculty.email;
            document.getElementById('phone').value = faculty.phone;
            document.getElementById('joiningDate').value = faculty.joiningDate;
        }, 100);
        
        const submitButton = form.querySelector('button[type="submit"]');
        if (submitButton) submitButton.textContent = 'Update Faculty';
        
        window.openModal('addFacultyModal');
    }
};

// Delete faculty
window.deleteFaculty = function(id) {
    if (confirm('Are you sure you want to delete this faculty member? This will also remove all course assignments.')) {
        if (window.facultyDB.deleteFaculty(id)) {
            alert('Faculty member deleted successfully.');
            updateFacultyTable();
        } else {
            alert('Failed to delete faculty member.');
        }
    }
};