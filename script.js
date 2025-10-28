// API Base URL
const API_BASE = 'http://localhost:5000/api';

// Utility function to get auth token
const getToken = () => localStorage.getItem('token');

// Utility function to make authenticated requests
const apiRequest = async (url, options = {}) => {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${url}`, {
        ...options,
        headers
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Network error' }));
        throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
};

document.addEventListener('DOMContentLoaded', () => {
    // ------------------------------
    // Navigation: Active State (Officer & User)
    // ------------------------------
    const navItems = document.querySelectorAll('.nav-item, .user-nav a, .officer-nav a');
    navItems.forEach(item => {
        if (item.href && window.location.href.includes(item.getAttribute('href'))) {
            item.classList.add('active');
        }
    });

    // ------------------------------
    // Category Buttons (Report Issue)
    // ------------------------------
    const categoryButtons = document.querySelectorAll('.category-button');
    categoryButtons.forEach(button => {
        button.addEventListener('click', () => {
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
        });
    });

    // ------------------------------
    // Submit Report Confirmation (Report Issue page)
    // ------------------------------
    const reportForm = document.querySelector('form');
    const successMsg = document.getElementById('success-msg');

    if (reportForm && successMsg) {
        reportForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            try {
                const formData = new FormData(reportForm);
                const reportData = {
                    title: formData.get('title'),
                    description: formData.get('description'),
                    category: formData.get('category'),
                    location: formData.get('location'),
                    latitude: formData.get('latitude'),
                    longitude: formData.get('longitude')
                };

                // Submit report to backend
                await apiRequest('/reports', {
                    method: 'POST',
                    body: JSON.stringify(reportData)
                });

                // Show floating success message
                successMsg.classList.add('show');

                // Disable inputs except file
                for (let el of reportForm.elements) {
                    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') {
                        if (el.type !== 'file') el.disabled = true;
                    }
                }

                // Hide success msg and redirect
                setTimeout(() => successMsg.classList.remove('show'), 1500);
                setTimeout(() => window.location.href = 'user_dashboard.html', 2000);
            } catch (error) {
                alert('Failed to submit report: ' + error.message);
                console.error('Report submission error:', error);
            }
        });
    }

    // ------------------------------
    // Detect My Location
    // ------------------------------
    const locationBtn = document.querySelector('.location-btn');
    if (locationBtn) {
        locationBtn.addEventListener('click', () => {
            if (!navigator.geolocation) {
                alert('Geolocation not supported.');
                return;
            }
            navigator.geolocation.getCurrentPosition((pos) => {
                const locInput = document.getElementById('location');
                if (locInput) {
                    locInput.value = `Lat: ${pos.coords.latitude}, Lng: ${pos.coords.longitude}`;
                }
            }, () => {
                alert('Unable to fetch location. Please enter manually.');
            });
        });
    }

    // ------------------------------
    // Password Toggle (Login)
    // ------------------------------
    const passwordToggle = document.querySelector('.password-toggle');
    if (passwordToggle) {
        passwordToggle.addEventListener('click', () => {
            const passwordField = document.getElementById('passwordField');
            if (!passwordField) return;
            if (passwordField.type === 'password') {
                passwordField.type = 'text';
                passwordToggle.textContent = '🙈';
            } else {
                passwordField.type = 'password';
                passwordToggle.textContent = '👁️';
            }
        });
    }

    // ------------------------------
    // Logout Button
    // ------------------------------
    const logoutBtn = document.querySelector('.logout-btn, .logout-button');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            window.location.href = 'user-login.html';
        });
    }

    // ------------------------------
    // Report Filter
    // ------------------------------
    const filterItems = document.querySelectorAll('.filter-item');
    const reportCards = document.querySelectorAll('.report-card');
    filterItems.forEach(item => {
        item.addEventListener('click', () => {
            filterItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            const status = item.getAttribute('data-status');
            reportCards.forEach(card => {
                card.style.display = (status === 'all' || card.dataset.status === status) ? 'flex' : 'none';
            });
        });
    });

    // ------------------------------
    // Tips Button
    // ------------------------------
    const viewTipsButton = document.querySelector('.view-tips-button');
    if (viewTipsButton) {
        viewTipsButton.addEventListener('click', () => {
            alert('💡 Tip: Use filters and sort to quickly manage reports!');
        });
    }

    // ------------------------------
    // Officer Dashboard Buttons
    // ------------------------------
    const dashboardButtons = document.querySelectorAll('.action-button');
    dashboardButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            if (action === 'assigned') window.location.href = 'workermanagement.html';
            if (action === 'all') window.location.href = 'allproblems.html';
        });
    });

    // ------------------------------
    // Sort Button
    // ------------------------------
    const sortButton = document.querySelector('.sort-button');
    if (sortButton) {
        sortButton.addEventListener('click', () => {
            alert('📊 Sorting reports by priority/date.');
        });
    }

    // ------------------------------
    // Report Card Click
    // ------------------------------
    reportCards.forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.classList.contains('assign-task-button')) return;
            const problem = card.querySelector('h3')?.textContent || 'Report';
            window.location.href = 'report_details.html?problem=' + encodeURIComponent(problem);
        });
    });

    // ------------------------------
    // Assign Task (Workers)
    // ------------------------------
    const assignButtons = document.querySelectorAll('.assign-task-button');
    assignButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const workerCard = button.closest('.worker-card');
            const workerName = workerCard.querySelector('h3').textContent;
            alert(`✅ Task assigned to ${workerName}`);
        });
    });

    // ------------------------------
    // Worker Profile Click
    // ------------------------------
    const workerCards = document.querySelectorAll('.worker-card');
    workerCards.forEach(card => {
        if (!card.querySelector('.assign-task-button')) {
            card.addEventListener('click', () => {
                const workerName = card.querySelector('h3').textContent;
                window.location.href = 'user_profile.html?name=' + encodeURIComponent(workerName);
            });
        }
    });

    // ------------------------------
    // More Options
    // ------------------------------
    const moreOptionsButton = document.querySelector('.more-options-button');
    if (moreOptionsButton) {
        moreOptionsButton.addEventListener('click', () => {
            alert('⚙️ More options menu.');
        });
    }

    // ------------------------------
    // Leaflet Map (Map Page)
    // ------------------------------
    const mapContainer = document.getElementById('map');
    if (mapContainer) {
        const map = L.map('map', { zoomControl: true }).setView([16.5062, 80.6480], 13);
        
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        const ongoingIcon = L.icon({
            iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34]
        });

        const completedIcon = L.icon({
            iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x-green.png",
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34]
        });

        const reports = [
            { coords: [16.5162, 80.6580], title: "Pothole on Main St", status: "Ongoing", icon: ongoingIcon },
            { coords: [16.5025, 80.6350], title: "Street Light Fixed at Park", status: "Completed", icon: completedIcon }
        ];

        reports.forEach(r => {
            L.marker(r.coords, { icon: r.icon }).addTo(map)
                .bindPopup(`<b>${r.title}</b><br>Status: ${r.status}`);
        });

        map.invalidateSize();
        window.addEventListener('resize', () => map.invalidateSize());
    }
});
