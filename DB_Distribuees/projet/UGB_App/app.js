const API_URL = '../Biblio/index.php';

// État d'Authentification
const currentUser = JSON.parse(localStorage.getItem('ugb_user'));
const currentSite = currentUser ? currentUser.site : null;

if (!currentUser || currentSite !== 'UGB') window.location.href = 'login.html';

// Affichage des Infos Utilisateur
const userIdDisplay = currentUser.id || currentUser.idemp || currentUser.IdEmp;
document.getElementById('user-info-display').textContent = `👤 ${userIdDisplay} - ${currentUser.nom}`;

document.addEventListener('DOMContentLoaded', () => {
    loadStudents();
    loadBooks();
    loadEmployees();

    document.getElementById('loan-form').addEventListener('submit', handleLoan);
    document.getElementById('student-form').addEventListener('submit', saveStudent);
    document.getElementById('book-form').addEventListener('submit', saveBook);
    document.getElementById('emp-form').addEventListener('submit', saveEmployeeLocal);

    // Charger les employés lors du clic sur l'onglet
    document.querySelectorAll('button[data-bs-target="#settings"]').forEach(t => t.addEventListener('shown.bs.tab', loadEmployees));
});

async function loadStudents(filter = null) {
    try {
        const action = filter === 'loans' ? 'etudiants_avec_emprunts' : 'etudiants';
        const response = await axios.get(`${API_URL}?action=${action}`);
        const students = response.data;
        const tbody = document.getElementById('students-list');
        const select = document.getElementById('loan-student');

        tbody.innerHTML = '';
        if (!filter) select.innerHTML = '<option value="">Sélectionner un étudiant</option>';

        if (!Array.isArray(students)) return;

        students.forEach(s => {
            const id = s.id || s.idetud || s.IdEtud;
            const isLocal = s.universite === currentSite;
            const actions = isLocal ? `
                <button class="btn btn-sm btn-outline-primary" onclick="editStudent('${encodeURIComponent(JSON.stringify(s))}')">✏️</button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteStudent(${id}, '${s.source_db}')">🗑️</button>
            ` : '<small class="text-muted">Lecture seule</small>';

            // Table Row
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${id}</td>
                <td>${s.nom}</td>
                <td>${s.universite}</td>
                <td>${s.specialite}</td>
                <td>
                    <span class="badge bg-${s.nbreemprunts > 0 ? 'warning' : 'secondary'}">${s.nbreemprunts} En cours</span>
                    ${s.nbreemprunts > 0 ? `<button class="btn btn-sm btn-link" onclick="showStudentLoans(${id}, '${s.source_db}')">Voir</button>` : ''}
                </td>
                <td>${actions}</td>
            `;
            tbody.appendChild(tr);

            // Option du Select
            if (!filter) {
                const option = document.createElement('option');
                option.value = id;
                option.textContent = `${s.nom} (${s.universite})`;
                select.appendChild(option);
            }
        });
    } catch (error) { console.error(error); }
}

async function showStudentLoans(studentId, site) {
    try {
        const response = await axios.get(`${API_URL}?action=emprunts_etudiant&id_etudiant=${studentId}&site=${site}`);
        const loans = response.data;
        const list = document.getElementById('loans-details-list');
        list.innerHTML = '';

        loans.forEach(l => {
            list.insertAdjacentHTML('beforeend', `
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    <div>
                        <strong>${l.titre}</strong> <br>
                        <small class="text-muted">Emprunté le: ${l.date_emprunt} (${l.site_ouvrage})</small><br>
                        <small class="text-danger">À rendre le: ${l.date_echeance || 'N/A'}</small>
                    </div>
                    <button class="btn btn-sm btn-primary" onclick="returnBook(${studentId}, ${l.id_ouvrage})">Restituer</button>
                </li>
            `);
        });

        // Show Modal (need to add HTML for this modal)
        new bootstrap.Modal(document.getElementById('loansModal')).show();
    } catch (e) { alert('Erreur chargement emprunts'); }
}

async function returnBook(studentId, bookId) {
    if (!confirm("Confirmer la restitution de l'ouvrage ?")) return;
    try {
        const response = await axios.post(`${API_URL}?action=retour`, {
            id_etudiant: studentId,
            id_ouvrage: bookId
        });
        if (response.data.success) {
            alert('Ouvrage restitué avec succès');
            location.reload();
        } else {
            alert(response.data.error);
        }
    } catch (e) { alert('Erreur serveur'); }
}

async function loadBooks() {
    try {
        const userId = currentUser ? (currentUser.id || currentUser.idemp || currentUser.IdEmp) : '';
        const response = await axios.get(`${API_URL}?action=ouvrages&id_utilisateur=${userId}`);
        const books = response.data;
        const tbody = document.getElementById('books-list');
        const select = document.getElementById('loan-book');

        tbody.innerHTML = '';
        select.innerHTML = '<option value="">Sélectionner un ouvrage</option>';

        if (!Array.isArray(books)) return;

        books.forEach(b => {
            const id = b.id || b.idouv || b.IdOuv;
            const isLocal = b.site === currentSite;
            const actions = isLocal ? `
                <button class="btn btn-sm btn-outline-primary" onclick="editBook('${encodeURIComponent(JSON.stringify(b))}')">✏️</button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteBook(${id}, '${b.site}')">🗑️</button>
            ` : '<small class="text-muted">Lecture seule</small>';

            // Ligne du Tableau
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${id}</td>
                <td>${b.titre}</td>
                <td>${b.editeur}</td>
                <td>${b.stock > 0 ? b.stock : '<span class="text-danger">Épuisé</span>'}</td>
                <td>${b.site}</td>
                <td>${actions}</td>
            `;
            tbody.appendChild(tr);

            if (b.stock > 0) {
                const option = document.createElement('option');
                option.value = id;
                option.textContent = `${b.titre} - ${b.site}`;
                select.appendChild(option);
            }
        });
    } catch (error) { console.error(error); }
}

// CRUD - Étudiants
function openStudentModal() {
    document.getElementById('student-form').reset();
    document.getElementById('st-id').value = '';
    new bootstrap.Modal(document.getElementById('studentModal')).show();
}

function editStudent(json) {
    const s = JSON.parse(decodeURIComponent(json));
    document.getElementById('st-id').value = s.id || s.idetud || s.IdEtud;
    document.getElementById('st-nom').value = s.nom;
    document.getElementById('st-adresse').value = s.adresse;
    document.getElementById('st-spec').value = s.specialite;
    new bootstrap.Modal(document.getElementById('studentModal')).show();
}

async function saveStudent(e) {
    e.preventDefault();
    const data = {
        id: document.getElementById('st-id').value,
        nom: document.getElementById('st-nom').value,
        adresse: document.getElementById('st-adresse').value,
        specialite: document.getElementById('st-spec').value,
        universite: currentSite
    };
    await axios.post(`${API_URL}?action=sauvegarder_etudiant`, data);
    location.reload();
}

async function deleteStudent(id, db) {
    if (!confirm('Supprimer cet étudiant ?')) return;
    await axios.post(`${API_URL}?action=supprimer_etudiant`, { id: id, source_bd: db });
    loadStudents();
}

// CRUD - Ouvrages
function openBookModal() {
    document.getElementById('book-form').reset();
    document.getElementById('bk-id').value = '';
    new bootstrap.Modal(document.getElementById('bookModal')).show();
}

function editBook(json) {
    const b = JSON.parse(decodeURIComponent(json));
    document.getElementById('bk-id').value = b.id || b.idouv || b.IdOuv;
    document.getElementById('bk-titre').value = b.titre;
    document.getElementById('bk-editeur').value = b.editeur;
    document.getElementById('bk-annee').value = b.annee;
    document.getElementById('bk-domaine').value = b.domaine;
    document.getElementById('bk-stock').value = b.stock;
    new bootstrap.Modal(document.getElementById('bookModal')).show();
}

async function saveBook(e) {
    e.preventDefault();
    const data = {
        id: document.getElementById('bk-id').value,
        titre: document.getElementById('bk-titre').value,
        editeur: document.getElementById('bk-editeur').value,
        annee: document.getElementById('bk-annee').value,
        domaine: document.getElementById('bk-domaine').value,
        stock: document.getElementById('bk-stock').value,
        site: currentSite
    };
    await axios.post(`${API_URL}?action=sauvegarder_ouvrage`, data);
    location.reload();
}

async function deleteBook(id, site) {
    if (!confirm('Supprimer cet ouvrage ?')) return;
    try {
        const response = await axios.post(`${API_URL}?action=supprimer_ouvrage`, { id: id, site: site });
        if (response.data.success) {
            loadBooks();
        } else {
            alert(response.data.error || 'Erreur lors de la suppression');
        }
    } catch (error) {
        console.error(error);
        alert('Erreur réseau ou serveur');
    }
}

// CRUD - EMPLOYES (UGB)
async function loadEmployees() {
    try {
        const userId = currentUser ? (currentUser.id || currentUser.idemp || currentUser.IdEmp) : '';
        const resp = await axios.get(`${API_URL}?action=employes&id_utilisateur=${userId}`);
        const list = document.getElementById('employees-list');
        list.innerHTML = '';

        resp.data.forEach(e => {
            const id = e.id || e.idemp || e.IdEmp;
            const isAdmin = id == 101;
            const deleteBtn = isAdmin
                ? '<button class="btn btn-sm text-muted" disabled>🔒</button>'
                : `<button class="btn btn-sm btn-outline-danger" onclick="deleteEmpLocal(${id})">🗑️</button>`;

            list.insertAdjacentHTML('beforeend', `
                <tr>
                    <td>${id}</td>
                    <td>${e.nom} <span class="badge bg-secondary">${isAdmin ? 'Admin' : ''}</span></td>
                    <td>${e.statut}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary" onclick="editEmpLocal('${encodeURIComponent(JSON.stringify(e))}')">✏️</button>
                        ${deleteBtn}
                    </td>
                </tr>
            `);
        });
    } catch (e) { console.error(e); }
}

function openEmpModal() {
    document.getElementById('emp-form').reset();
    document.getElementById('emp-id').value = '';
    new bootstrap.Modal(document.getElementById('empModal')).show();
}

function editEmpLocal(json) {
    const e = JSON.parse(decodeURIComponent(json));
    document.getElementById('emp-id').value = e.id || e.idemp || e.IdEmp;
    document.getElementById('emp-nom').value = e.nom;
    document.getElementById('emp-adresse').value = e.adresse;
    document.getElementById('emp-statut').value = e.statut;
    new bootstrap.Modal(document.getElementById('empModal')).show();
}

async function saveEmployeeLocal(e) {
    e.preventDefault();
    const data = {
        id: document.getElementById('emp-id').value,
        site: currentSite,
        nom: document.getElementById('emp-nom').value,
        adresse: document.getElementById('emp-adresse').value,
        statut: document.getElementById('emp-statut').value
    };
    await axios.post(`${API_URL}?action=sauvegarder_employe`, data);
    location.reload();
}

async function deleteEmpLocal(id) {
    if (!confirm('Retirer cet employé ?')) return;
    await axios.post(`${API_URL}?action=supprimer_employe`, { id: id, site: currentSite });
    loadEmployees();
}

async function handleLoan(e) {
    e.preventDefault();
    const msgDiv = document.getElementById('loan-message');
    try {
        const response = await axios.post(`${API_URL}?action=emprunt`, {
            id_etudiant: document.getElementById('loan-student').value,
            id_ouvrage: document.getElementById('loan-book').value
        });
        if (response.data.success) {
            alert('Prêt effectué !');
            location.reload();
        } else {
            msgDiv.innerHTML = `<div class="alert alert-danger">${response.data.error}</div>`;
        }
    } catch (error) {
        msgDiv.innerHTML = `<div class="alert alert-danger">Erreur: ${error.message}</div>`;
    }
}
