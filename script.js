// Smooth scrolling function
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Form validation functions
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePhone(phone) {
    // Vietnamese phone number format
    const phoneRegex = /^(\+84|84|0)[3|5|7|8|9][0-9]{8}$/;
    return phone === '' || phoneRegex.test(phone.replace(/\s/g, ''));
}

function validateFullName(name) {
    return name.trim().length >= 2;
}

// Show error message
function showError(fieldId, message) {
    const errorElement = document.getElementById(fieldId + 'Error');
    const inputElement = document.getElementById(fieldId);
    
    if (errorElement && inputElement) {
        errorElement.textContent = message;
        inputElement.classList.add('error');
    }
}

// Clear error message
function clearError(fieldId) {
    const errorElement = document.getElementById(fieldId + 'Error');
    const inputElement = document.getElementById(fieldId);
    
    if (errorElement && inputElement) {
        errorElement.textContent = '';
        inputElement.classList.remove('error');
    }
}

// Real-time validation
function setupRealTimeValidation() {
    const fullNameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');

    // Full name validation
    fullNameInput.addEventListener('blur', function() {
        if (!validateFullName(this.value)) {
            showError('fullName', 'Họ tên phải có ít nhất 2 ký tự');
        } else {
            clearError('fullName');
        }
    });

    fullNameInput.addEventListener('input', function() {
        if (this.classList.contains('error') && validateFullName(this.value)) {
            clearError('fullName');
        }
    });

    // Email validation
    emailInput.addEventListener('blur', function() {
        if (this.value && !validateEmail(this.value)) {
            showError('email', 'Email không hợp lệ');
        } else {
            clearError('email');
        }
    });

    emailInput.addEventListener('input', function() {
        if (this.classList.contains('error') && validateEmail(this.value)) {
            clearError('email');
        }
    });

    // Phone validation
    phoneInput.addEventListener('blur', function() {
        if (!validatePhone(this.value)) {
            showError('phone', 'Số điện thoại không hợp lệ (VD: 0901234567)');
        } else {
            clearError('phone');
        }
    });

    phoneInput.addEventListener('input', function() {
        if (this.classList.contains('error') && validatePhone(this.value)) {
            clearError('phone');
        }
    });
}

// Form submission handler
function handleFormSubmission() {
    const form = document.getElementById('registrationForm');
    const successMessage = document.getElementById('successMessage');

    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        // Get form data
        const formData = new FormData(form);
        const data = {
            fullName: formData.get('fullName'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            interest: formData.get('interest'),
            message: formData.get('message'),
            timestamp: new Date().toISOString()
        };

        // Validate all fields
        let isValid = true;

        // Clear previous errors
        ['fullName', 'email', 'phone'].forEach(clearError);

        // Validate full name
        if (!validateFullName(data.fullName)) {
            showError('fullName', 'Họ tên là bắt buộc và phải có ít nhất 2 ký tự');
            isValid = false;
        }

        // Validate email
        if (!data.email) {
            showError('email', 'Email là bắt buộc');
            isValid = false;
        } else if (!validateEmail(data.email)) {
            showError('email', 'Email không hợp lệ');
            isValid = false;
        }

        // Validate phone (optional but must be valid if provided)
        if (data.phone && !validatePhone(data.phone)) {
            showError('phone', 'Số điện thoại không hợp lệ');
            isValid = false;
        }

        if (!isValid) {
            return;
        }

        // Disable submit button
        const submitBtn = form.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Đang xử lý...';

        try {
            // Simulate API call
            await simulateAPICall(data);

            // Save to localStorage (demo purpose)
            saveToLocalStorage(data);

            // Show success message
            form.style.display = 'none';
            successMessage.style.display = 'block';

            // Scroll to success message
            successMessage.scrollIntoView({ behavior: 'smooth' });

            console.log('Form submitted successfully:', data);

        } catch (error) {
            console.error('Submission error:', error);
            alert('Có lỗi xảy ra. Vui lòng thử lại sau.');
        } finally {
            // Re-enable submit button
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });
}

// Simulate API call
function simulateAPICall(data) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulate random success/failure (90% success rate)
            if (Math.random() > 0.1) {
                resolve({ success: true, message: 'Data saved successfully' });
            } else {
                reject(new Error('Server error'));
            }
        }, 1500);
    });
}

// Save data to localStorage
function saveToLocalStorage(data) {
    try {
        let registrations = JSON.parse(localStorage.getItem('registrations') || '[]');
        registrations.push(data);
        localStorage.setItem('registrations', JSON.stringify(registrations));
        
        // Also save latest registration
        localStorage.setItem('latestRegistration', JSON.stringify(data));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
}

// Load and display saved registrations (for demo)
function loadSavedRegistrations() {
    try {
        const registrations = JSON.parse(localStorage.getItem('registrations') || '[]');
        console.log('Saved registrations:', registrations);
        return registrations;
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        return [];
    }
}

// Navigation scroll effect
function setupScrollEffect() {
    const header = document.querySelector('.header');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
        } else {
            header.style.background = '#fff';
            header.style.backdropFilter = 'none';
        }
    });
}

// Smooth scroll for navigation links
function setupNavigationLinks() {
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            scrollToSection(targetId);
        });
    });
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Web Portfolio initialized!');
    
    // Setup all functionality
    setupRealTimeValidation();
    handleFormSubmission();
    setupScrollEffect();
    setupNavigationLinks();
    
    // Load saved data (for demo)
    const savedRegistrations = loadSavedRegistrations();
    if (savedRegistrations.length > 0) {
        console.log(`Found ${savedRegistrations.length} saved registration(s)`);
    }
    
    // Add some interactive effects
    const skillCards = document.querySelectorAll('.skill-card');
    skillCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        card.classList.add('fade-in');
    });
});

// Utility function to get form data as object
function getFormData(form) {
    const formData = new FormData(form);
    const data = {};
    for (let [key, value] of formData.entries()) {
        data[key] = value;
    }
    return data;
}

// Export functions for testing (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        validateEmail,
        validatePhone,
        validateFullName,
        scrollToSection
    };
}