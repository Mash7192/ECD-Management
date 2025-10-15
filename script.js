let children = JSON.parse(localStorage.getItem('children')) || [
            { id: 1, firstName: "Emma", lastName: "Wilson", dob: "2020-05-15", gender: "female", parentName: "Sarah Wilson", parentPhone: "123-456-7890", parentEmail: "sarah@example.com", address: "123 Main St", class: "Preschool", enrollmentDate: "2023-01-10" },
            { id: 2, firstName: "Noah", lastName: "Smith", dob: "2019-08-22", gender: "male", parentName: "John Smith", parentPhone: "123-456-7891", parentEmail: "john@example.com", address: "456 Oak Ave", class: "Toddlers", enrollmentDate: "2023-02-15" }
        ];
        
        let staff = JSON.parse(localStorage.getItem('staff')) || [
            { id: 1, name: "Sarah Johnson", role: "Teacher", email: "sarah@example.com", phone: "123-456-7890", hireDate: "2022-01-15", address: "789 Pine St" },
            { id: 2, name: "Michael Brown", role: "Assistant", email: "michael@example.com", phone: "123-456-7891", hireDate: "2022-03-20", address: "321 Elm St" }
        ];
        
        let classes = JSON.parse(localStorage.getItem('classes')) || [
            { id: 1, name: "Toddlers", ageGroup: "1-2 years", capacity: 12, teacher: "Sarah Johnson", schedule: "Mon-Fri, 8am-12pm" },
            { id: 2, name: "Preschool", ageGroup: "3-4 years", capacity: 15, teacher: "Michael Brown", schedule: "Mon-Fri, 8am-3pm" }
        ];
        
        let attendance = JSON.parse(localStorage.getItem('attendance')) || [];
        let assessments = JSON.parse(localStorage.getItem('assessments')) || [];
        let activityLog = JSON.parse(localStorage.getItem('activityLog')) || [];

        // Initialize the application
        document.addEventListener('DOMContentLoaded', function() {
            console.log("Initializing ECD Management System...");
            
            // Set current date for attendance
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('attendance-date').value = today;
            
            // Initialize all components
            initNavigation();
            initModals();
            initEventListeners();
            
            // Load initial data
            updateDashboard();
            loadChildrenTable();
            loadStaffTable();
            loadClassesCards();
            loadAttendanceTable();
            loadAssessmentsTable();
            populateClassOptions();
            populateTeacherOptions();
            
            console.log("ECD Management System initialized successfully!");
        });

        // Navigation functionality
        function initNavigation() {
            const navItems = document.querySelectorAll('.nav-links li');
            
            navItems.forEach(item => {
                item.addEventListener('click', function() {
                    // Update active nav item
                    navItems.forEach(nav => nav.classList.remove('active'));
                    this.classList.add('active');
                    
                    // Show the corresponding section
                    const sectionId = this.getAttribute('data-section');
                    document.querySelectorAll('.content-section').forEach(section => {
                        section.classList.remove('active');
                    });
                    document.getElementById(sectionId).classList.add('active');
                    
                    // Update page title
                    document.getElementById('page-title').textContent = this.textContent.trim();
                    
                    console.log(`Navigated to: ${sectionId}`);
                });
            });
        }

        // Modal functionality
        function initModals() {
            const modals = document.querySelectorAll('.modal');
            const closeButtons = document.querySelectorAll('.close-modal');
            
            // Close modals
            closeButtons.forEach(button => {
                button.addEventListener('click', function() {
                    modals.forEach(modal => modal.classList.remove('active'));
                });
            });
            
            // Close modal when clicking outside
            modals.forEach(modal => {
                modal.addEventListener('click', function(e) {
                    if (e.target === modal) {
                        modal.classList.remove('active');
                    }
                });
            });
        }

        // Initialize event listeners
        function initEventListeners() {
            // Child form
            document.getElementById('child-form').addEventListener('submit', handleChildFormSubmit);
            document.getElementById('add-child-btn').addEventListener('click', function() {
                document.getElementById('child-modal').classList.add('active');
            });
            
            // Staff form
            document.getElementById('staff-form').addEventListener('submit', handleStaffFormSubmit);
            document.getElementById('add-staff-btn').addEventListener('click', function() {
                document.getElementById('staff-modal').classList.add('active');
            });
            
            // Class form
            document.getElementById('class-form').addEventListener('submit', handleClassFormSubmit);
            document.getElementById('add-class-btn').addEventListener('click', function() {
                document.getElementById('class-modal').classList.add('active');
            });
            
            // Attendance
            document.getElementById('mark-all-attendance-btn').addEventListener('click', markAllPresent);
            document.getElementById('attendance-date').addEventListener('change', loadAttendanceTable);
            
            // Reports
            document.querySelectorAll('.generate-report').forEach(button => {
                button.addEventListener('click', function() {
                    const reportType = this.getAttribute('data-report');
                    generateReport(reportType);
                });
            });
            
            // Assessment button
            document.getElementById('add-assessment-btn').addEventListener('click', function() {
                showAlert('Assessment feature coming soon!', 'success');
            });
        }

        // Update dashboard with current data
        function updateDashboard() {
            document.getElementById('children-count').textContent = children.length;
            document.getElementById('staff-count').textContent = staff.length;
            document.getElementById('classes-count').textContent = classes.length;
            
            // Calculate today's attendance rate
            const today = new Date().toISOString().split('T')[0];
            const todayAttendance = attendance.filter(a => a.date === today);
            const presentCount = todayAttendance.filter(a => a.status === 'present').length;
            const attendanceRate = todayAttendance.length > 0 ? 
                Math.round((presentCount / todayAttendance.length) * 100) : 0;
            document.getElementById('attendance-rate').textContent = `${attendanceRate}%`;
            
            // Load recent activity
            loadRecentActivity();
        }

        // Load children table
        function loadChildrenTable() {
            const tableBody = document.getElementById('children-table');
            tableBody.innerHTML = '';
            
            if (children.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No children enrolled yet.</td></tr>';
                return;
            }
            
            children.forEach(child => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${child.firstName} ${child.lastName}</td>
                    <td>${calculateAge(child.dob)} years</td>
                    <td>${child.parentName}</td>
                    <td>${child.class || 'Not assigned'}</td>
                    <td>${formatDate(child.enrollmentDate)}</td>
                    <td class="action-buttons">
                        <button class="action-btn btn-primary" onclick="editChild(${child.id})">Edit</button>
                        <button class="action-btn btn-danger" onclick="deleteChild(${child.id})">Delete</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        }

        // Load staff table
        function loadStaffTable() {
            const tableBody = document.getElementById('staff-table');
            tableBody.innerHTML = '';
            
            staff.forEach(member => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${member.name}</td>
                    <td>${member.role}</td>
                    <td>${member.email}</td>
                    <td>${member.phone}</td>
                    <td>${formatDate(member.hireDate)}</td>
                    <td class="action-buttons">
                        <button class="action-btn btn-primary" onclick="editStaff(${member.id})">Edit</button>
                        <button class="action-btn btn-danger" onclick="deleteStaff(${member.id})">Delete</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        }

        // Load classes as cards
        function loadClassesCards() {
            const container = document.getElementById('classes-cards');
            container.innerHTML = '';
            
            classes.forEach(cls => {
                const childCount = children.filter(child => child.class === cls.name).length;
                const percentage = Math.round((childCount / cls.capacity) * 100);
                
                const card = document.createElement('div');
                card.className = 'card';
                card.innerHTML = `
                    <div class="card-header">
                        <h3>${cls.name}</h3>
                    </div>
                    <div class="card-body">
                        <p><strong>Age Group:</strong> ${cls.ageGroup}</p>
                        <p><strong>Teacher:</strong> ${cls.teacher}</p>
                        <p><strong>Schedule:</strong> ${cls.schedule}</p>
                        <p><strong>Enrollment:</strong> ${childCount} / ${cls.capacity} (${percentage}%)</p>
                        <div style="background: #e0e0e0; border-radius: 5px; margin-top: 10px;">
                            <div style="height: 10px; background: ${percentage > 80 ? '#e74c3c' : percentage > 60 ? '#f39c12' : '#2ecc71'}; width: ${percentage}%; border-radius: 5px;"></div>
                        </div>
                    </div>
                    <div class="card-footer">
                        <button class="btn btn-primary" onclick="viewClassDetails(${cls.id})">View Details</button>
                        <button class="btn btn-secondary" onclick="editClass(${cls.id})">Edit</button>
                    </div>
                `;
                container.appendChild(card);
            });
        }

        // Load attendance table
        function loadAttendanceTable() {
            const tableBody = document.getElementById('attendance-table');
            const selectedDate = document.getElementById('attendance-date').value;
            tableBody.innerHTML = '';
            
            // Get attendance for selected date
            const dateAttendance = attendance.filter(a => a.date === selectedDate);
            
            if (children.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No children enrolled yet.</td></tr>';
                return;
            }
            
            children.forEach(child => {
                const existingRecord = dateAttendance.find(a => a.childId === child.id);
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${child.firstName} ${child.lastName}</td>
                    <td>${child.class || 'Not assigned'}</td>
                    <td>
                        <select class="attendance-status" data-child-id="${child.id}">
                            <option value="present" ${existingRecord?.status === 'present' ? 'selected' : ''}>Present</option>
                            <option value="absent" ${existingRecord?.status === 'absent' ? 'selected' : ''}>Absent</option>
                            <option value="late" ${existingRecord?.status === 'late' ? 'selected' : ''}>Late</option>
                            <option value="excused" ${existingRecord?.status === 'excused' ? 'selected' : ''}>Excused</option>
                        </select>
                    </td>
                    <td><input type="time" class="check-in-time" data-child-id="${child.id}" value="${existingRecord?.checkIn || ''}"></td>
                    <td><input type="time" class="check-out-time" data-child-id="${child.id}" value="${existingRecord?.checkOut || ''}"></td>
                    <td>
                        <button class="action-btn btn-primary save-attendance" data-child-id="${child.id}">Save</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
            
            // Add event listeners to save buttons
            document.querySelectorAll('.save-attendance').forEach(button => {
                button.addEventListener('click', function() {
                    const childId = parseInt(this.getAttribute('data-child-id'));
                    const status = document.querySelector(`.attendance-status[data-child-id="${childId}"]`).value;
                    const checkIn = document.querySelector(`.check-in-time[data-child-id="${childId}"]`).value;
                    const checkOut = document.querySelector(`.check-out-time[data-child-id="${childId}"]`).value;
                    
                    saveAttendance(childId, selectedDate, status, checkIn, checkOut);
                });
            });
        }

        // Load assessments table
        function loadAssessmentsTable() {
            const tableBody = document.getElementById('assessments-table');
            tableBody.innerHTML = '';
            
            if (assessments.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No assessments recorded yet.</td></tr>';
                return;
            }
            
            assessments.forEach(assessment => {
                const child = children.find(c => c.id === assessment.childId);
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${child ? `${child.firstName} ${child.lastName}` : 'Unknown'}</td>
                    <td>${formatDate(assessment.date)}</td>
                    <td>${assessment.domain}</td>
                    <td>${assessment.score}/10</td>
                    <td>${assessment.assessor}</td>
                    <td class="action-buttons">
                        <button class="action-btn btn-primary">View</button>
                        <button class="action-btn btn-secondary">Edit</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        }

        // Load recent activity
        function loadRecentActivity() {
            const tableBody = document.getElementById('recent-activity');
            tableBody.innerHTML = '';
            
            // If no activity, add some sample data
            if (activityLog.length === 0) {
                const sampleActivities = [
                    { date: new Date(), child: "Emma Wilson", activity: "Enrolled in Preschool class", staff: "Sarah Johnson" },
                    { date: new Date(Date.now() - 86400000), child: "Noah Smith", activity: "Completed cognitive assessment", staff: "Michael Brown" },
                    { date: new Date(Date.now() - 172800000), child: "Olivia Davis", activity: "Parent meeting scheduled", staff: "Sarah Johnson" }
                ];
                
                sampleActivities.forEach(activity => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${formatDate(activity.date)}</td>
                        <td>${activity.child}</td>
                        <td>${activity.activity}</td>
                        <td>${activity.staff}</td>
                    `;
                    tableBody.appendChild(row);
                });
            } else {
                // Display actual activity log (latest 5 activities)
                activityLog.slice(0, 5).forEach(activity => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${formatDate(activity.date)}</td>
                        <td>${activity.child}</td>
                        <td>${activity.activity}</td>
                        <td>${activity.staff}</td>
                    `;
                    tableBody.appendChild(row);
                });
            }
        }

        // Populate class options in forms
        function populateClassOptions() {
            const classSelect = document.getElementById('class-assignment');
            classSelect.innerHTML = '<option value="">Select Class</option>';
            
            classes.forEach(cls => {
                const option = document.createElement('option');
                option.value = cls.name;
                option.textContent = cls.name;
                classSelect.appendChild(option);
            });
        }

        // Populate teacher options in forms
        function populateTeacherOptions() {
            const teacherSelect = document.getElementById('class-teacher');
            teacherSelect.innerHTML = '<option value="">Select Teacher</option>';
            
            const teachers = staff.filter(member => member.role === 'Teacher' || member.role === 'Assistant');
            teachers.forEach(teacher => {
                const option = document.createElement('option');
                option.value = teacher.name;
                option.textContent = teacher.name;
                teacherSelect.appendChild(option);
            });
        }

        // Handle child form submission
        function handleChildFormSubmit(e) {
            e.preventDefault();
            
            const newChild = {
                id: children.length > 0 ? Math.max(...children.map(c => c.id)) + 1 : 1,
                firstName: document.getElementById('first-name').value,
                lastName: document.getElementById('last-name').value,
                dob: document.getElementById('dob').value,
                gender: document.getElementById('gender').value,
                parentName: document.getElementById('parent-name').value,
                parentPhone: document.getElementById('parent-phone').value,
                parentEmail: document.getElementById('parent-email').value,
                address: document.getElementById('address').value,
                class: document.getElementById('class-assignment').value,
                enrollmentDate: new Date().toISOString().split('T')[0]
            };
            
            children.push(newChild);
            saveToLocalStorage('children', children);
            
            // Add to activity log
            activityLog.unshift({
                date: new Date(),
                child: `${newChild.firstName} ${newChild.lastName}`,
                activity: "Enrolled in ECD center",
                staff: "Admin User"
            });
            saveToLocalStorage('activityLog', activityLog);
            
            // Close modal and refresh data
            document.getElementById('child-modal').classList.remove('active');
            document.getElementById('child-form').reset();
            
            updateDashboard();
            loadChildrenTable();
            loadClassesCards();
            loadAttendanceTable();
            
            showAlert('Child added successfully!', 'success');
        }

        // Handle staff form submission
        function handleStaffFormSubmit(e) {
            e.preventDefault();
            
            const newStaff = {
                id: staff.length > 0 ? Math.max(...staff.map(s => s.id)) + 1 : 1,
                name: document.getElementById('staff-name').value,
                role: document.getElementById('staff-role').value,
                email: document.getElementById('staff-email').value,
                phone: document.getElementById('staff-phone').value,
                address: document.getElementById('staff-address').value,
                hireDate: new Date().toISOString().split('T')[0]
            };
            
            staff.push(newStaff);
            saveToLocalStorage('staff', staff);
            
            // Close modal and refresh data
            document.getElementById('staff-modal').classList.remove('active');
            document.getElementById('staff-form').reset();
            
            updateDashboard();
            loadStaffTable();
            populateTeacherOptions();
            
            showAlert('Staff member added successfully!', 'success');
        }

        // Handle class form submission
        function handleClassFormSubmit(e) {
            e.preventDefault();
            
            const minAge = parseInt(document.getElementById('min-age').value);
            const maxAge = parseInt(document.getElementById('max-age').value);
            
            if (minAge >= maxAge) {
                showAlert('Maximum age must be greater than minimum age!', 'error');
                return;
            }
            
            const newClass = {
                id: classes.length > 0 ? Math.max(...classes.map(c => c.id)) + 1 : 1,
                name: document.getElementById('class-name').value,
                ageGroup: `${minAge}-${maxAge} years`,
                capacity: parseInt(document.getElementById('class-capacity').value),
                teacher: document.getElementById('class-teacher').value,
                schedule: document.getElementById('class-schedule').value
            };
            
            classes.push(newClass);
            saveToLocalStorage('classes', classes);
            
            // Close modal and refresh data
            document.getElementById('class-modal').classList.remove('active');
            document.getElementById('class-form').reset();
            
            updateDashboard();
            loadClassesCards();
            populateClassOptions();
            
            showAlert('Class added successfully!', 'success');
        }

        // Save attendance record
        function saveAttendance(childId, date, status, checkIn, checkOut) {
            // Remove existing record for this child and date
            attendance = attendance.filter(a => !(a.childId === childId && a.date === date));
            
            // Add new record
            attendance.push({
                childId,
                date,
                status,
                checkIn,
                checkOut,
                recordedBy: "Admin User",
                recordedAt: new Date().toISOString()
            });
            
            saveToLocalStorage('attendance', attendance);
            loadAttendanceTable();
            updateDashboard();
            
            showAlert('Attendance saved successfully!', 'success');
        }

        // Mark all children as present
        function markAllPresent() {
            const selectedDate = document.getElementById('attendance-date').value;
            const currentTime = new Date().toTimeString().split(' ')[0].substring(0, 5);
            
            children.forEach(child => {
                // Remove existing record for this child and date
                attendance = attendance.filter(a => !(a.childId === child.id && a.date === selectedDate));
                
                // Add new record
                attendance.push({
                    childId: child.id,
                    date: selectedDate,
                    status: 'present',
                    checkIn: currentTime,
                    checkOut: '',
                    recordedBy: "Admin User",
                    recordedAt: new Date().toISOString()
                });
            });
            
            saveToLocalStorage('attendance', attendance);
            loadAttendanceTable();
            updateDashboard();
            
            showAlert('All children marked as present!', 'success');
        }

        // Generate reports
        function generateReport(type) {
            let reportContent = '';
            
            switch(type) {
                case 'enrollment':
                    reportContent = `Enrollment Report\nGenerated on: ${new Date().toLocaleDateString()}\n\n`;
                    reportContent += `Total Children: ${children.length}\n`;
                    reportContent += `Total Staff: ${staff.length}\n`;
                    reportContent += `Total Classes: ${classes.length}\n\n`;
                    
                    classes.forEach(cls => {
                        const childCount = children.filter(child => child.class === cls.name).length;
                        reportContent += `${cls.name}: ${childCount} children\n`;
                    });
                    break;
                    
                case 'attendance':
                    const today = new Date().toISOString().split('T')[0];
                    const todayAttendance = attendance.filter(a => a.date === today);
                    const presentCount = todayAttendance.filter(a => a.status === 'present').length;
                    
                    reportContent = `Attendance Report\nDate: ${today}\n\n`;
                    reportContent += `Present: ${presentCount}\n`;
                    reportContent += `Absent: ${todayAttendance.length - presentCount}\n`;
                    reportContent += `Total: ${todayAttendance.length}\n`;
                    reportContent += `Attendance Rate: ${Math.round((presentCount / todayAttendance.length) * 100)}%\n`;
                    break;
                    
                case 'assessment':
                    reportContent = `Assessment Report\nGenerated on: ${new Date().toLocaleDateString()}\n\n`;
                    reportContent += `Total Assessments: ${assessments.length}\n\n`;
                    
                    // Group by domain
                    const domains = {};
                    assessments.forEach(assessment => {
                        if (!domains[assessment.domain]) {
                            domains[assessment.domain] = [];
                        }
                        domains[assessment.domain].push(assessment);
                    });
                    
                    for (const domain in domains) {
                        reportContent += `${domain}: ${domains[domain].length} assessments\n`;
                    }
                    break;
            }
            
            // In a real application, you would generate a PDF or download a file
            // For this demo, we'll just show an alert with the report content
            alert(`Report Generated:\n\n${reportContent}`);
            showAlert(`${type.charAt(0).toUpperCase() + type.slice(1)} report generated!`, 'success');
        }

        // Show alert message
        function showAlert(message, type) {
            const alertContainer = document.getElementById('alert-container');
            const alertId = 'alert-' + Date.now();
            
            const alert = document.createElement('div');
            alert.id = alertId;
            alert.className = `alert alert-${type}`;
            alert.textContent = message;
            alert.style.display = 'block';
            
            alertContainer.appendChild(alert);
            
            // Auto remove after 5 seconds
            setTimeout(() => {
                const alertElement = document.getElementById(alertId);
                if (alertElement) {
                    alertElement.remove();
                }
            }, 5000);
        }

        // Utility functions
        function calculateAge(dob) {
            const birthDate = new Date(dob);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
            return age;
        }

        function formatDate(dateString) {
            const options = { year: 'numeric', month: 'short', day: 'numeric' };
            return new Date(dateString).toLocaleDateString(undefined, options);
        }

        function saveToLocalStorage(key, data) {
            localStorage.setItem(key, JSON.stringify(data));
        }

        // Placeholder functions for future implementation
        function editChild(id) {
            showAlert(`Edit child with ID: ${id} - This feature would open an edit form`, 'success');
        }

        function deleteChild(id) {
            if (confirm('Are you sure you want to delete this child?')) {
                children = children.filter(child => child.id !== id);
                saveToLocalStorage('children', children);
                loadChildrenTable();
                updateDashboard();
                showAlert('Child deleted successfully!', 'success');
            }
        }

        function editStaff(id) {
            showAlert(`Edit staff with ID: ${id} - This feature would open an edit form`, 'success');
        }

        function deleteStaff(id) {
            if (confirm('Are you sure you want to delete this staff member?')) {
                staff = staff.filter(member => member.id !== id);
                saveToLocalStorage('staff', staff);
                loadStaffTable();
                updateDashboard();
                populateTeacherOptions();
                showAlert('Staff member deleted successfully!', 'success');
            }
        }

        function viewClassDetails(id) {
            const cls = classes.find(c => c.id === id);
            if (cls) {
                const childCount = children.filter(child => child.class === cls.name).length;
                alert(`Class Details:\n\nName: ${cls.name}\nAge Group: ${cls.ageGroup}\nTeacher: ${cls.teacher}\nSchedule: ${cls.schedule}\nEnrollment: ${childCount}/${cls.capacity}`);
            }
        }

        function editClass(id) {
            showAlert(`Edit class with ID: ${id} - This feature would open an edit form`, 'success');
        }