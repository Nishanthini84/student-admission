// Kongunadu College Admission Form JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize form
    initializeForm();
    
    // Set up event listeners
    setupEventListeners();
    
    // Set up auto-calculations
    setupAutoCalculations();
});

function initializeForm() {
    // Set current date
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    document.getElementById('admissionDate').value = formattedDate;
    
    // Generate admission number
    const admissionNo = 'KCE' + today.getFullYear() + String(Date.now()).slice(-6);
    document.getElementById('admissionNo').value = admissionNo;
}

function setupEventListeners() {
    // Pin code individual digit inputs
    setupDigitInputs('.pin-digit', 6);
    
    // Phone number individual digit inputs
    setupDigitInputs('.phone-digit', 10);
    
    // Academic marks auto-calculation
    setupAcademicCalculations();
    
    // Fee calculations
    setupFeeCalculations();
    
    // Signature file uploads
    setupSignatureUploads();
    
    // Form validation
    document.getElementById('admissionForm').addEventListener('submit', handleFormSubmit);
    
    // Branch selection logic
    setupBranchSelection();
}

function setupDigitInputs(selector, maxDigits) {
    const inputs = document.querySelectorAll(selector);
    
    inputs.forEach((input, index) => {
        input.addEventListener('input', function(e) {
            // Only allow numbers
            this.value = this.value.replace(/[^0-9]/g, '');
            
            // Move to next input if digit entered
            if (this.value.length === 1 && index < maxDigits - 1) {
                const nextInput = inputs[index + 1];
                if (nextInput) nextInput.focus();
            }
        });
        
        input.addEventListener('keydown', function(e) {
            // Move to previous input on backspace
            if (e.key === 'Backspace' && this.value === '' && index > 0) {
                const prevInput = inputs[index - 1];
                if (prevInput) {
                    prevInput.focus();
                    prevInput.value = '';
                }
            }
        });
    });
}

function setupAcademicCalculations() {
    // HSC total calculation
    const hscSubjects = ['tamil_hsc', 'english_hsc', 'physics_hsc', 'chemistry_hsc', 'maths_hsc', 'cs_bio_hsc'];
    
    hscSubjects.forEach(subject => {
        const input = document.querySelector(`input[name="${subject}"]`);
        if (input) {
            input.addEventListener('input', calculateHSCTotal);
        }
    });
    
    // SSLC total calculation
    const sslcSubjects = ['tamil_sslc', 'english_sslc', 'physics_sslc', 'chemistry_sslc', 'maths_sslc', 'cs_bio_sslc'];
    
    sslcSubjects.forEach(subject => {
        const input = document.querySelector(`input[name="${subject}"]`);
        if (input) {
            input.addEventListener('input', calculateSSLCTotal);
        }
    });
}

function calculateHSCTotal() {
    const subjects = ['tamil_hsc', 'english_hsc', 'physics_hsc', 'chemistry_hsc', 'maths_hsc', 'cs_bio_hsc'];
    let total = 0;
    
    subjects.forEach(subject => {
        const input = document.querySelector(`input[name="${subject}"]`);
        if (input && input.value) {
            total += parseInt(input.value) || 0;
        }
    });
    
    const totalInput = document.querySelector('input[name="total_hsc"]');
    const percentInput = document.querySelector('input[name="percent_hsc"]');
    
    if (totalInput) totalInput.value = total;
    if (percentInput && total > 0) {
        const percentage = ((total / 600) * 100).toFixed(2);
        percentInput.value = percentage;
    }
}

function calculateSSLCTotal() {
    const subjects = ['tamil_sslc', 'english_sslc', 'physics_sslc', 'chemistry_sslc', 'maths_sslc', 'cs_bio_sslc'];
    let total = 0;
    
    subjects.forEach(subject => {
        const input = document.querySelector(`input[name="${subject}"]`);
        if (input && input.value) {
            total += parseInt(input.value) || 0;
        }
    });
    
    const totalInput = document.querySelector('input[name="total_sslc"]');
    const percentInput = document.querySelector('input[name="total_percent"]');
    
    if (totalInput) totalInput.value = total;
    if (percentInput && total > 0) {
        const percentage = ((total / 600) * 100).toFixed(2);
        percentInput.value = percentage;
    }
}

function setupFeeCalculations() {
    // Management quota fee calculations
    const mgmtFees = ['tuition_mgmt', 'development_mgmt', 'admission_mgmt', 'caution_mgmt', 'optional_mgmt'];
    const mgmtScholarships = ['sc_st_scholarship_mgmt', 'fg_scholarship_mgmt'];
    const mgmtHostelFees = ['bus_fee_mgmt', 'hostel_fee_mgmt', 'mess_bill_mgmt', 'room_rent_mgmt', 'laundry_mgmt'];
    
    [...mgmtFees, ...mgmtScholarships, ...mgmtHostelFees].forEach(fee => {
        const input = document.querySelector(`input[name="${fee}"]`);
        if (input) {
            input.addEventListener('input', () => calculateFees('mgmt'));
        }
    });
    
    // Government quota fee calculations
    const govtFees = ['tuition_govt', 'development_govt', 'admission_govt', 'caution_govt', 'optional_govt'];
    const govtScholarships = ['sc_st_scholarship_govt', 'fg_scholarship_govt'];
    const govtHostelFees = ['bus_fee_govt', 'hostel_fee_govt', 'mess_bill_govt', 'room_rent_govt', 'laundry_govt'];
    
    [...govtFees, ...govtScholarships, ...govtHostelFees].forEach(fee => {
        const input = document.querySelector(`input[name="${fee}"]`);
        if (input) {
            input.addEventListener('input', () => calculateFees('govt'));
        }
    });
}

function calculateFees(type) {
    const suffix = type === 'mgmt' ? '_mgmt' : '_govt';
    
    // Calculate total college fees before scholarships
    const basicFees = [
        `tuition${suffix}`,
        `development${suffix}`,
        `admission${suffix}`,
        `caution${suffix}`,
        `optional${suffix}`
    ];
    
    let basicTotal = 0;
    basicFees.forEach(fee => {
        const input = document.querySelector(`input[name="${fee}"]`);
        if (input && input.value) {
            basicTotal += parseFloat(input.value) || 0;
        }
    });
    
    // Update total field
    const totalInput = document.querySelector(`input[name="total${suffix}"]`);
    if (totalInput) totalInput.value = basicTotal.toFixed(2);
    
    // Calculate scholarships
    const scholarships = [
        `sc_st_scholarship${suffix}`,
        `fg_scholarship${suffix}`
    ];
    
    let totalScholarship = 0;
    scholarships.forEach(scholarship => {
        const input = document.querySelector(`input[name="${scholarship}"]`);
        if (input && input.value) {
            totalScholarship += parseFloat(input.value) || 0;
        }
    });
    
    // Calculate college fees after scholarships
    const collegeFees = basicTotal - totalScholarship;
    const collegeFeesInput = document.querySelector(`input[name="college_fees${suffix}"]`);
    if (collegeFeesInput) collegeFeesInput.value = collegeFees.toFixed(2);
    
    // Calculate hostel fees
    const hostelFees = [
        `bus_fee${suffix}`,
        `hostel_fee${suffix}`,
        `mess_bill${suffix}`,
        `room_rent${suffix}`,
        `laundry${suffix}`
    ];
    
    let totalHostelFees = 0;
    hostelFees.forEach(fee => {
        const input = document.querySelector(`input[name="${fee}"]`);
        if (input && input.value) {
            totalHostelFees += parseFloat(input.value) || 0;
        }
    });
    
    const hostelTotalInput = document.querySelector(`input[name="hostel_total${suffix}"]`);
    if (hostelTotalInput) hostelTotalInput.value = totalHostelFees.toFixed(2);
    
    // Calculate overall fees
    const overallFees = collegeFees + totalHostelFees;
    const overallFeesInput = document.querySelector(`input[name="overall_fees${suffix}"]`);
    if (overallFeesInput) overallFeesInput.value = overallFees.toFixed(2);
}

function setupBranchSelection() {
    // When a branch is selected, update the branch awarded field
    const branchCheckboxes = document.querySelectorAll('input[name="branch"]');
    
    branchCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            if (this.checked) {
                // Uncheck other branches (single selection)
                branchCheckboxes.forEach(cb => {
                    if (cb !== this) cb.checked = false;
                });
                
                // Update branch awarded field
                const branchAwardedInput = document.getElementById('finalBranchAwarded');
                if (branchAwardedInput) {
                    branchAwardedInput.value = this.value;
                }
            }
        });
    });
}

function setupSignatureUploads() {
    // Student signature upload
    const studentSignatureInput = document.getElementById('studentSignatureFile');
    const studentPreview = document.getElementById('studentSignaturePreview');
    
    if (studentSignatureInput && studentPreview) {
        studentSignatureInput.addEventListener('change', function(e) {
            handleSignatureUpload(e, studentPreview, 'Student Signature');
        });
        
        // Initialize as empty
        studentPreview.classList.add('empty');
    }
    
    // Parent signature upload
    const parentSignatureInput = document.getElementById('parentSignatureFile');
    const parentPreview = document.getElementById('parentSignaturePreview');
    
    if (parentSignatureInput && parentPreview) {
        parentSignatureInput.addEventListener('change', function(e) {
            handleSignatureUpload(e, parentPreview, 'Parent/Guardian Signature');
        });
        
        // Initialize as empty
        parentPreview.classList.add('empty');
    }
}

function handleSignatureUpload(event, previewElement, signatureType) {
    const file = event.target.files[0];
    
    if (!file) {
        previewElement.innerHTML = '';
        previewElement.classList.add('empty');
        return;
    }
    
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
        showAlert('error', 'Please select a PNG or JPG image file for ' + signatureType);
        event.target.value = '';
        previewElement.innerHTML = '';
        previewElement.classList.add('empty');
        return;
    }
    
    // Validate file size (1MB = 1024 * 1024 bytes)
    if (file.size > 1024 * 1024) {
        showAlert('error', signatureType + ' file size must be less than 1MB');
        event.target.value = '';
        previewElement.innerHTML = '';
        previewElement.classList.add('empty');
        return;
    }
    
    // Show preview
    const reader = new FileReader();
    reader.onload = function(e) {
        previewElement.classList.remove('empty');
        previewElement.innerHTML = `
            <img src="${e.target.result}" alt="${signatureType}" title="${signatureType}">
            <button type="button" class="remove-signature" onclick="removeSignature('${event.target.id}', '${previewElement.id}')" title="Remove signature">×</button>
        `;
    };
    reader.readAsDataURL(file);
}

function removeSignature(inputId, previewId) {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    
    if (input) input.value = '';
    if (preview) {
        preview.innerHTML = '';
        preview.classList.add('empty');
    }
}

function showPage2() {
    if (validatePage1()) {
        document.getElementById('page1').style.display = 'none';
        document.getElementById('page2').style.display = 'block';
        window.scrollTo(0, 0);
    }
}

function showPage1() {
    document.getElementById('page2').style.display = 'none';
    document.getElementById('page1').style.display = 'block';
    window.scrollTo(0, 0);
}

function validatePage1() {
    const requiredFields = [
        { id: 'studentName', name: 'Student Name' },
        { id: 'fatherName', name: 'Father\'s Name' },
        { id: 'dateOfBirth', name: 'Date of Birth' },
        { id: 'address', name: 'Address' }
    ];
    
    let isValid = true;
    let missingFields = [];
    
    requiredFields.forEach(field => {
        const input = document.getElementById(field.id);
        if (!input || !input.value.trim()) {
            isValid = false;
            missingFields.push(field.name);
            if (input) {
                input.style.borderColor = '#dc3545';
                input.style.backgroundColor = '#fff5f5';
            }
        } else if (input) {
            input.style.borderColor = '';
            input.style.backgroundColor = '';
        }
    });
    
    // Validate at least one branch is selected
    const branchSelected = document.querySelector('input[name="branch"]:checked');
    if (!branchSelected) {
        isValid = false;
        missingFields.push('Branch Selection');
    }
    
    // Validate community selection
    const communitySelected = document.querySelector('input[name="community"]:checked');
    if (!communitySelected) {
        isValid = false;
        missingFields.push('Community');
    }
    
    // Validate gender selection
    const genderSelected = document.querySelector('input[name="gender"]:checked');
    if (!genderSelected) {
        isValid = false;
        missingFields.push('Gender');
    }
    
    if (!isValid) {
        showAlert('error', `Please fill in the following required fields: ${missingFields.join(', ')}`);
        return false;
    }
    
    return true;
}

function handleFormSubmit(event) {
    event.preventDefault();
    
    if (!validateForm()) {
        return false;
    }
    
    // Show loading state
    const submitBtn = event.target.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.innerHTML = originalText + ' <span class="loading"></span>';
    submitBtn.disabled = true;
    
    // Collect form data
    const formData = collectFormData();
    
    // Submit to backend
    submitApplication(formData)
        .then(response => {
            if (response.success) {
                showAlert('success', 'Application submitted successfully! Your admission number is: ' + response.admissionNumber);
                // Optionally redirect or reset form
                setTimeout(() => {
                    window.location.reload();
                }, 3000);
            } else {
                throw new Error(response.message || 'Submission failed');
            }
        })
        .catch(error => {
            console.error('Submission error:', error);
            showAlert('error', 'Error submitting application: ' + error.message);
        })
        .finally(() => {
            // Restore button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
}

function validateForm() {
    // Page 1 validation
    if (!validatePage1()) {
        showPage1();
        return false;
    }
    
    return true;
}

function collectFormData() {
    const form = document.getElementById('admissionForm');
    const formData = new FormData(form);
    
    // Collect pin code from individual digits
    const pinDigits = document.querySelectorAll('.pin-digit');
    const pinCode = Array.from(pinDigits).map(input => input.value).join('');
    if (pinCode) {
        formData.set('pin_code', pinCode);
    }
    
    // Collect phone numbers from individual digits
    const phoneGroups = [
        { name: 'father_phone', selector: '.contact-info .form-group:nth-child(1) .phone-digit' },
        { name: 'mother_phone', selector: '.contact-info .form-group:nth-child(2) .phone-digit' },
        { name: 'student_phone', selector: '.contact-info .form-group:nth-child(3) .phone-digit' }
    ];
    
    phoneGroups.forEach(group => {
        const digits = document.querySelectorAll(group.selector);
        const phoneNumber = Array.from(digits).map(input => input.value).join('');
        if (phoneNumber) {
            formData.set(group.name, phoneNumber);
        }
    });
    
    // Collect selected branches
    const selectedBranches = Array.from(document.querySelectorAll('input[name="branch"]:checked'))
        .map(input => input.value);
    formData.set('selected_branches', JSON.stringify(selectedBranches));
    
    // Add metadata
    const admissionDate = document.getElementById('admissionDate').value;
    const admissionNumber = document.getElementById('admissionNo').value;
    
    if (admissionDate) formData.set('admission_date', admissionDate);
    if (admissionNumber) formData.set('admission_number', admissionNumber);
    
    return formData;
}

async function submitApplication(formData) {
    try {
        const response = await fetch('/api/students/register', {
            method: 'POST',
            body: formData // Don't set Content-Type header for FormData with files
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        return result;
        
    } catch (error) {
        console.error('Network error:', error);
        throw new Error('Network error: Please check your connection and try again.');
    }
}

function showAlert(type, message) {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());
    
    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    // Insert at top of form
    const formContainer = document.querySelector('.form-container');
    formContainer.insertBefore(alert, formContainer.firstChild);
    
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        alert.remove();
    }, 5000);
    
    // Scroll to alert
    alert.scrollIntoView({ behavior: 'smooth' });
}

// Utility function to format numbers as currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);
}

// Print functionality
function printForm() {
    window.print();
}

// Auto-save functionality (optional)
function autoSave() {
    const formData = collectFormData();
    localStorage.setItem('kongunadu_admission_draft', JSON.stringify(formData));
}

// Load saved draft (optional)
function loadDraft() {
    const saved = localStorage.getItem('kongunadu_admission_draft');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            // Populate form fields with saved data
            Object.keys(data).forEach(key => {
                const input = document.querySelector(`[name="${key}"]`);
                if (input) {
                    input.value = data[key];
                }
            });
            
            showAlert('info', 'Loaded previously saved draft');
        } catch (error) {
            console.error('Error loading draft:', error);
        }
    }
}

// Export for global access
window.showPage1 = showPage1;
window.showPage2 = showPage2;
window.printForm = printForm;
