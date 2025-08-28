// Student Admission & Fee Management System - JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize form
    initializeForm();
    
    // Set up event listeners
    setupEventListeners();
    
    // Set up signature uploads
    setupSignatureUploads();
    
    // Set up fee calculations
    setupFeeCalculations();
});

function initializeForm() {
    console.log('Initializing Student Admission Form...');
    
    // Set up form submission
    const form = document.getElementById('admissionForm');
    if (form) {
        form.addEventListener('submit', handleFormSubmission);
    }
}

function setupEventListeners() {
    // Form validation on blur
    const requiredFields = ['name', 'email', 'department'];
    
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('blur', validateField);
            field.addEventListener('input', clearFieldError);
        }
    });
    
    // Email validation
    const emailField = document.getElementById('email');
    if (emailField) {
        emailField.addEventListener('blur', validateEmail);
    }
}

function setupSignatureUploads() {
    // Student signature upload
    const studentSignatureInput = document.getElementById('student_signature');
    const studentPreview = document.getElementById('studentSignaturePreview');
    
    if (studentSignatureInput) {
        studentSignatureInput.addEventListener('change', function() {
            handleFileUpload(this, studentPreview);
        });
    }
    
    // Parent signature upload
    const parentSignatureInput = document.getElementById('parent_signature');
    const parentPreview = document.getElementById('parentSignaturePreview');
    
    if (parentSignatureInput) {
        parentSignatureInput.addEventListener('change', function() {
            handleFileUpload(this, parentPreview);
        });
    }
}

function setupFeeCalculations() {
    const feeInputs = ['tuition_fee', 'development_fee', 'admission_fee', 'scholarship'];
    
    feeInputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('input', calculateTotalFee);
        }
    });
    
    // Initial calculation
    calculateTotalFee();
}

function handleFileUpload(input, previewElement) {
    const file = input.files[0];
    
    if (!file) {
        if (previewElement) previewElement.style.display = 'none';
        return;
    }
    
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
        alert('Please upload only JPEG or PNG image files.');
        input.value = '';
        if (previewElement) previewElement.style.display = 'none';
        return;
    }
    
    // Validate file size (1MB)
    if (file.size > 1024 * 1024) {
        alert('File size must be less than 1MB. Please compress your image.');
        input.value = '';
        if (previewElement) previewElement.style.display = 'none';
        return;
    }
    
    // Preview the image
    if (previewElement) {
        const reader = new FileReader();
        reader.onload = function(e) {
            previewElement.src = e.target.result;
            previewElement.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

function calculateTotalFee() {
    const tuitionFee = parseFloat(document.getElementById('tuition_fee')?.value || 0);
    const developmentFee = parseFloat(document.getElementById('development_fee')?.value || 0);
    const admissionFee = parseFloat(document.getElementById('admission_fee')?.value || 0);
    const scholarship = parseFloat(document.getElementById('scholarship')?.value || 0);
    
    const subtotal = tuitionFee + developmentFee + admissionFee;
    const total = Math.max(0, subtotal - scholarship);
    
    const totalFeeElement = document.getElementById('total_fee');
    if (totalFeeElement) {
        totalFeeElement.value = total.toFixed(2);
    }
    
    // Update display if exists
    const displayElement = document.getElementById('totalFeeDisplay');
    if (displayElement) {
        displayElement.textContent = `₹${total.toLocaleString('en-IN')}`;
    }
}

function validateField(event) {
    const field = event.target;
    const value = field.value.trim();
    
    if (!value) {
        showFieldError(field, 'This field is required');
        return false;
    }
    
    clearFieldError(field);
    return true;
}

function validateEmail() {
    const emailField = document.getElementById('email');
    const email = emailField?.value.trim();
    
    if (!email) {
        showFieldError(emailField, 'Email is required');
        return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showFieldError(emailField, 'Please enter a valid email address');
        return false;
    }
    
    clearFieldError(emailField);
    return true;
}

function showFieldError(field, message) {
    if (!field) return;
    
    field.classList.add('error');
    
    let errorElement = field.parentNode?.querySelector('.error-message');
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        field.parentNode?.appendChild(errorElement);
    }
    
    errorElement.textContent = message;
}

function clearFieldError(event) {
    const field = event.target || event;
    if (!field) return;
    
    field.classList.remove('error');
    
    const errorElement = field.parentNode?.querySelector('.error-message');
    if (errorElement) {
        errorElement.remove();
    }
}

async function handleFormSubmission(event) {
    event.preventDefault();
    
    console.log('Form submission started...');
    
    // Validate form
    if (!validateForm()) {
        showErrorMessage('Please fill all required fields correctly.');
        return;
    }
    
    // Show loading state
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn?.innerHTML || 'Submit Application';
    if (submitBtn) {
        submitBtn.innerHTML = '⏳ Submitting...';
        submitBtn.disabled = true;
    }
    
    try {
        const formData = new FormData();
        const form = document.getElementById('admissionForm');
        
        if (!form) {
            throw new Error('Form not found');
        }
        
        // Append all form data
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            if (input.type === 'file') {
                if (input.files[0]) {
                    formData.append(input.name, input.files[0]);
                }
            } else if (input.type !== 'submit') {
                formData.append(input.name, input.value || '');
            }
        });
        
        const response = await fetch('/api/students', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            showSuccessMessage(`
                <h3>🎉 Application Submitted Successfully!</h3>
                <p><strong>Application ID:</strong> ${result.studentId || 'Generated'}</p>
                <p>You will receive an email confirmation once your admission is processed.</p>
                <p>Please save your Application ID for future reference.</p>
            `);
            
            // Reset form
            form.reset();
            document.querySelectorAll('.preview-img').forEach(img => {
                img.style.display = 'none';
            });
            calculateTotalFee();
        } else {
            showErrorMessage('Submission failed: ' + (result.message || 'Please try again.'));
        }
    } catch (error) {
        console.error('Submission error:', error);
        showErrorMessage('Network error. Please check your connection and try again.');
    } finally {
        // Restore button
        if (submitBtn) {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
}

function validateForm() {
    let isValid = true;
    
    // Check required fields
    const requiredFields = ['name', 'email', 'department'];
    
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field && !field.value.trim()) {
            showFieldError(field, 'This field is required');
            isValid = false;
        }
    });
    
    // Validate email
    if (!validateEmail()) {
        isValid = false;
    }
    
    // Check signatures
    const studentSignature = document.getElementById('student_signature');
    const parentSignature = document.getElementById('parent_signature');
    
    if (studentSignature && !studentSignature.files[0]) {
        showFieldError(studentSignature, 'Student signature is required');
        isValid = false;
    }
    
    if (parentSignature && !parentSignature.files[0]) {
        showFieldError(parentSignature, 'Parent signature is required');
        isValid = false;
    }
    
    return isValid;
}

function showSuccessMessage(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-success';
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #d4edda;
        color: #155724;
        border: 1px solid #c3e6cb;
        border-radius: 8px;
        padding: 20px;
        max-width: 400px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 1000;
    `;
    alertDiv.innerHTML = `
        ${message}
        <button onclick="this.parentElement.remove()" style="
            position: absolute; 
            top: 10px; 
            right: 15px; 
            border: none; 
            background: none; 
            font-size: 20px;
            cursor: pointer;
        ">&times;</button>
    `;
    
    document.body.appendChild(alertDiv);
    
    // Auto remove after 8 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 8000);
}

function showErrorMessage(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-error';
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #f8d7da;
        color: #721c24;
        border: 1px solid #f5c6cb;
        border-radius: 8px;
        padding: 20px;
        max-width: 400px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 1000;
    `;
    alertDiv.innerHTML = `
        <strong>❌ Error!</strong><br>
        ${message}
        <button onclick="this.parentElement.remove()" style="
            position: absolute; 
            top: 10px; 
            right: 15px; 
            border: none; 
            background: none; 
            font-size: 20px;
            cursor: pointer;
        ">&times;</button>
    `;
    
    document.body.appendChild(alertDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}
            this.value = this.value.replace(/[^0-9]/g, '');
            
            // Move to next input if digit entered
            if (this.value.length === 1 && index < maxDigits - 1) {
                const nextInput = inputs[index + 1];
                if (nextInput) {
                    nextInput.focus();
                }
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
    
    document.getElementById('hscTotal').textContent = total;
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
    
    document.getElementById('sslcTotal').textContent = total;
    
    // Calculate percentage (assuming max marks is 3000 for 6 subjects)
    const percentage = total > 0 ? ((total / 3000) * 100).toFixed(2) : 0;
    document.getElementById('sslcPercentage').textContent = percentage + '%';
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
    // Basic form validation
    const form = document.getElementById('admissionForm');
    
    // Check required fields
    const requiredFields = ['name', 'gender', 'email', 'address'];
    for (let field of requiredFields) {
        const input = form.querySelector(`[name="${field}"]`);
        if (input && !input.value.trim()) {
            showAlert('error', `Please fill in the ${field.replace('_', ' ')} field`);
            input.focus();
            return false;
        }
    }
    
    // Check if at least one branch is selected
    const selectedBranches = form.querySelectorAll('input[name="branch"]:checked');
    if (selectedBranches.length === 0) {
        showAlert('error', 'Please select at least one branch');
        return false;
    }
    
    // Check pin code
    const pinDigits = document.querySelectorAll('.pin-digit');
    const pinCode = Array.from(pinDigits).map(input => input.value).join('');
    if (pinCode.length !== 6) {
        showAlert('error', 'Please enter a complete 6-digit pin code');
        return false;
    }
    
    // Check email format
    const emailInput = form.querySelector('[name="email"]');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailInput && !emailRegex.test(emailInput.value)) {
        showAlert('error', 'Please enter a valid email address');
        emailInput.focus();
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
        { name: 'father_phone', selector: '.contact-section .form-group:nth-child(1) .phone-digit' },
        { name: 'mother_phone', selector: '.contact-section .form-group:nth-child(2) .phone-digit' },
        { name: 'student_phone', selector: '.contact-section .form-group:nth-child(3) .phone-digit' }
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
    alert.className = `alert ${type}`;
    alert.textContent = message;
    
    // Add to container
    const container = document.getElementById('alertContainer');
    container.appendChild(alert);
    
    // Show with animation
    setTimeout(() => alert.classList.add('show'), 10);
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        alert.classList.remove('show');
        setTimeout(() => alert.remove(), 300);
    }, 5000);
}

// Save form data to localStorage periodically
function saveFormData() {
    const form = document.getElementById('admissionForm');
    const formData = new FormData(form);
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        // Don't save file inputs
        if (typeof value === 'string') {
            data[key] = value;
        }
    }
    
    localStorage.setItem('admission_form_draft', JSON.stringify(data));
}

function loadFormData() {
    const saved = localStorage.getItem('admission_form_draft');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            // Populate form fields with saved data
            Object.keys(data).forEach(key => {
                const input = document.querySelector(`[name="${key}"]`);
                if (input && input.type !== 'file') {
                    input.value = data[key];
                }
            });
            
            showAlert('info', 'Loaded previously saved draft');
        } catch (error) {
            console.error('Error loading draft:', error);
        }
    }
}

// Auto-save form data every 30 seconds
setInterval(saveFormData, 30000);

// Load saved data on page load
document.addEventListener('DOMContentLoaded', loadFormData);
