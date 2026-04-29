document.addEventListener('DOMContentLoaded', function () {
    // --- GESTION DU THÈME VISUEL ---
    const updateAppTheme = (univ) => {
        document.body.classList.remove('theme-ugb', 'theme-uad');
        if (univ && univ !== 'ALL') {
            document.body.classList.add(`theme-${univ.toLowerCase()}`);
        }
    };
    window.applyTheme = updateAppTheme;

    const savedUniv = localStorage.getItem('selectedUniv') || 'ALL';
    updateAppTheme(savedUniv);

    // Initialisation des icônes Lucide
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Gestion de l'université sélectionnée
    const univSelector = document.getElementById('universitySelector');
    const univBadge = document.getElementById('univBadge');

    if (univSelector) {
        // Définir la valeur initiale depuis le localStorage
        const savedUniv = localStorage.getItem('selectedUniv') || 'ALL';
        univSelector.value = savedUniv;

        // Mettre à jour le badge au démarrage
        updateUnivBadge(savedUniv);

        // Écouteur de changement
        univSelector.addEventListener('change', function () {
            const selected = this.value;
            localStorage.setItem('selectedUniv', selected);

            // Effet visuel de chargement "Senior Designer"
            document.body.style.opacity = '0.5';
            document.body.style.transition = 'opacity 0.2s';

            setTimeout(() => {
                window.location.reload();
            }, 150);
        });
    }

    function updateUnivBadge(univ) {
        if (!univBadge) return;

        if (univ === 'ALL') {
            univBadge.innerHTML = `
                <div class="d-flex gap-1">
                    <div class="university-badge badge-ugb" style="padding: 2px 8px; font-size: 10px;">UGB</div>
                    <div class="university-badge badge-uad" style="padding: 2px 8px; font-size: 10px;">UAD</div>
                </div>
            `;
        } else {
            const config = {
                'UGB': { name: 'UGB Gaston Berger', class: 'badge-ugb' },
                'UAD': { name: 'UAD Alioune Diop', class: 'badge-uad' }
            };
            const item = config[univ];
            univBadge.innerHTML = `<div class="university-badge ${item.class}">${univ}</div>`;
        }
    }

    // --- SYSTÈME DE SESSION GLOBAL ---
    if (window.DataService) {
        const ds = window.DataService;
        const currentUser = ds.getCurrentUser();
        const isLoginPage = window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html');

        if (!currentUser && !isLoginPage) {
            window.location.href = 'login.html';
            return;
        }

        if (currentUser) {
            // Peuplement automatique des placeholders utilisateur s'ils existent
            const nameEl = document.getElementById('userName');
            const roleEl = document.getElementById('userRole');
            const initialEl = document.getElementById('userInitial');
            const yearEl = document.getElementById('year');

            if (nameEl) nameEl.textContent = currentUser.nom;
            if (roleEl) roleEl.textContent = currentUser.role;
            if (yearEl) yearEl.textContent = new Date().getFullYear();
            if (initialEl) {
                const parts = currentUser.nom.split(' ');
                initialEl.textContent = parts.length > 1 ? (parts[0][0] + parts[1][0]).toUpperCase() : parts[0][0].toUpperCase();
            }
        }
    }

    // --- SYSTÈME DE NOTIFICATIONS (TOASTS) ---
    const toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-4';
    toastContainer.style.zIndex = '2000';
    document.body.appendChild(toastContainer);

    window.showToast = function (message, type = 'success') {
        const id = 'toast-' + Date.now();
        const icon = type === 'success' ? 'check-circle' : 'alert-circle';
        const color = type === 'success' ? 'text-emerald-600' : 'text-red-600';
        const bg = type === 'success' ? 'bg-emerald-50' : 'bg-red-50';
        const border = type === 'success' ? 'border-emerald-100' : 'border-red-100';

        const toastHtml = `
            <div id="${id}" class="toast show animate-slide-up" role="alert" aria-live="assertive" aria-atomic="true" style="min-width: 300px; border-radius: 1.25rem; border: 1px solid transparent; background: white; box-shadow: var(--shadow-lg);">
                <div class="toast-body p-4 d-flex align-items-center gap-3">
                    <div class="p-2 ${bg} ${color} rounded-xl">
                        <i data-lucide="${icon}" style="width: 20px; height: 20px;"></i>
                    </div>
                    <div class="flex-grow-1">
                        <p class="mb-0 text-sm font-bold text-slate-900">${message}</p>
                    </div>
                    <button type="button" class="btn-close text-slate-400" data-bs-dismiss="toast" aria-label="Close" style="font-size: 0.75rem;"></button>
                </div>
            </div>
        `;
        toastContainer.insertAdjacentHTML('beforeend', toastHtml);
        lucide.createIcons();

        const toastEl = document.getElementById(id);
        setTimeout(() => {
            if (toastEl) {
                toastEl.classList.remove('show');
                setTimeout(() => toastEl.remove(), 500);
            }
        }, 4000);
    }

    // Gestion du Logout avec effet smooth
    document.addEventListener('click', function (e) {
        const btn = e.target.closest('.btn-logout');
        if (btn) {
            e.preventDefault();
            document.body.style.opacity = '0';
            document.body.style.transition = 'opacity 0.4s';
            setTimeout(() => {
                if (window.DataService) {
                    window.DataService.logout();
                } else {
                    localStorage.removeItem('biblio_session');
                    window.location.href = 'login.html';
                }
            }, 400);
        }
    });
});
