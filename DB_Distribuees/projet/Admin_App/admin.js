const API_URL = '../Biblio/index.php';

document.addEventListener('DOMContentLoaded', () => {
    loadStats();
    loadGlobalData();
    // Liens Formulaires
    document.getElementById('emp-form').addEventListener('submit', saveEmployee);
    document.getElementById('book-form').addEventListener('submit', saveBook);
});

function showSection(id) {
    document.querySelectorAll('.content > div').forEach(d => d.style.display = 'none');
    document.getElementById(`section-${id}`).style.display = 'block';

    document.querySelectorAll('.sidebar a').forEach(a => a.classList.remove('active'));
    event.target.classList.add('active');
}

async function loadStats() {
    try {
        const response = await axios.get(`${API_URL}?action=statistiques`);
        const stats = response.data;

        document.getElementById('stat-students').innerText = stats.students.total;
        document.getElementById('stat-books').innerText = stats.books.total;
        document.getElementById('stat-loans').innerText = stats.loans.total;

        const ctx = document.getElementById('siteChart').getContext('2d');
        if (window.myChart) window.myChart.destroy();
        window.myChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['UGB (St-Louis)', 'UAD (Bambey)'],
                datasets: [{
                    data: [stats.students.ugb, stats.students.uad],
                    backgroundColor: ['#0d6efd', '#198754']
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom' },
                    title: { display: true, text: 'Répartition des Étudiants' }
                }
            }
        });

    } catch (error) { console.error(error); }
}

async function loadGlobalData() {
    try {
        // Étudiants
        const respS = await axios.get(`${API_URL}?action=etudiants`);
        document.getElementById('admin-students-list').innerHTML = respS.data.map(s => `
            <tr><td>${s.id || s.idetud}</td><td>${s.nom}</td><td><span class="badge bg-${s.universite === 'UGB' ? 'primary' : 'success'}">${s.universite}</span></td><td>${s.specialite}</td></tr>
        `).join('');

        // Ouvrages
        const respB = await axios.get(`${API_URL}?action=ouvrages`);
        document.getElementById('admin-books-list').innerHTML = respB.data.map(b => `
            <tr>
                <td>${b.id || b.idouv}</td>
                <td>${b.titre}</td>
                <td>
                    <span class="badge bg-${b.stock > 0 ? 'info' : 'danger'}">${b.stock} en stock</span>
                </td>
                <td><span class="badge bg-${b.site === 'UGB' ? 'primary' : 'success'}">${b.site}</span></td>
                <td>
                    <button class="btn btn-sm btn-outline-dark" onclick="editBook('${encodeURIComponent(JSON.stringify(b))}')">✏️ Edit / Stock</button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteBook(${b.id || b.idouv}, '${b.site}')">🗑️</button>
                </td>
            </tr>
        `).join('');

        // Employés
        const respE = await axios.get(`${API_URL}?action=employes`);
        const listUGB = document.getElementById('list-emp-ugb');
        const listUAD = document.getElementById('list-emp-uad');

        listUGB.innerHTML = '';
        listUAD.innerHTML = '';

        respE.data.forEach(e => {
            const id = e.id || e.idemp;
            const isAdmin = (e.site === 'UGB' && id == 101) || (e.site === 'UAD' && id == 201);

            const deleteBtn = isAdmin
                ? `<button class="btn btn-sm text-muted" disabled>🔒</button>`
                : `<button class="btn btn-sm text-danger" onclick="deleteEmp(${id}, '${e.site}')">🗑️</button>`;

            const html = `
                <tr>
                    <td>${id}</td>
                    <td>${e.nom} <span class="badge bg-secondary">${isAdmin ? 'Admin' : ''}</span></td>
                    <td>${e.statut}</td>
                    <td>
                        <button class="btn btn-sm btn-light" onclick="editEmp('${encodeURIComponent(JSON.stringify(e))}')">✏️</button>
                        ${deleteBtn}
                    </td>
                </tr>
            `;
            if (e.site === 'UGB') listUGB.insertAdjacentHTML('beforeend', html);
            else listUAD.insertAdjacentHTML('beforeend', html);
        });

    } catch (e) { console.error(e); }
}

// CRUD Ouvrages
function openBookModal() {
    document.getElementById('book-form').reset();
    document.getElementById('bk-id').value = '';
    document.getElementById('bk-site').disabled = false;
    new bootstrap.Modal(document.getElementById('bookModal')).show();
}

function editBook(json) {
    const b = JSON.parse(decodeURIComponent(json));
    document.getElementById('bk-id').value = b.id || b.idouv;
    document.getElementById('bk-titre').value = b.titre;
    document.getElementById('bk-editeur').value = b.editeur;
    document.getElementById('bk-annee').value = b.annee;
    document.getElementById('bk-domaine').value = b.domaine;
    document.getElementById('bk-stock').value = b.stock;
    document.getElementById('bk-site').value = b.site; // UGB or UAD
    // On ne permet pas de changer le site d'un livre existant pour simplifier (sinon DELETE + INSERT)
    document.getElementById('bk-site').disabled = true;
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
        site: document.getElementById('bk-site').value
    };
    await axios.post(`${API_URL}?action=sauvegarder_ouvrage`, data);
    location.reload();
}

async function deleteBook(id, site) {
    if (!confirm('Supprimer cet ouvrage ?')) return;
    try {
        const response = await axios.post(`${API_URL}?action=supprimer_ouvrage`, { id: id, site: site });
        if (response.data.success) {
            loadGlobalData();
        } else {
            alert(response.data.error || 'Erreur lors de la suppression');
        }
    } catch (error) {
        console.error(error);
        alert('Erreur réseau ou serveur');
    }
}

// CRUD Personnel
function openEmpModal(site) {
    document.getElementById('emp-form').reset();
    document.getElementById('emp-id').value = '';
    document.getElementById('emp-site').value = site;
    new bootstrap.Modal(document.getElementById('empModal')).show();
}

function editEmp(json) {
    const e = JSON.parse(decodeURIComponent(json));
    document.getElementById('emp-id').value = e.id || e.idemp;
    document.getElementById('emp-site').value = e.site || e.bibliotheque;
    document.getElementById('emp-nom').value = e.nom;
    document.getElementById('emp-adresse').value = e.adresse;
    document.getElementById('emp-statut').value = e.statut;
    new bootstrap.Modal(document.getElementById('empModal')).show();
}

async function saveEmployee(e) {
    e.preventDefault();
    const data = {
        id: document.getElementById('emp-id').value,
        site: document.getElementById('emp-site').value,
        nom: document.getElementById('emp-nom').value,
        adresse: document.getElementById('emp-adresse').value,
        statut: document.getElementById('emp-statut').value
    };
    await axios.post(`${API_URL}?action=sauvegarder_employe`, data);
    location.reload();
}

async function deleteEmp(id, site) {
    if (!confirm('Retirer cet employé ?')) return;
    await axios.post(`${API_URL}?action=supprimer_employe`, { id: id, site: site });
    loadGlobalData();
}
