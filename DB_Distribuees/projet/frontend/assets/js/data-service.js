/**
 * BIBLIOUNIV DATA SERVICE (Senior FullStack)
 * Gère la communication via API REST avec le backend PHP.
 */

const API_URL = "http://localhost:8000/Biblio/index.php";

const DataService = {
    // --- HELPERS ---
    async _fetch(action, params = {}, method = 'GET', body = null) {
        const url = new URL(API_URL);
        url.searchParams.append('action', action);
        Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));

        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(url, options);
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`API Error: ${response.status} - ${errorText}`);
            }
            return await response.json();
        } catch (error) {
            console.error(`DataService Error (${action}):`, error);
            throw error;
        }
    },

    // --- INITIALISATION ---
    init() {
        console.log('🌐 DataService initialized with API backend.');
    },

    // --- STUDENTS ---
    async getStudents() {
        // L'API retourne la liste des étudiants
        const raw = await this._fetch('etudiants');
        // Normalisation: .id (from IdEtud/idetud), .nom (nom), etc.
        return raw.map(s => ({
            ...s,
            id: s.IdEtud || s.idetud || s.id,
            nom: s.nom || s.Nom,
            universite: s.universite || s.Universite || s.source_db,
            specialite: s.specialite || s.Specialite,
            adresse: s.adresse || s.Adresse,
            nbreEmprunts: s.nbreEmprunts || s.nbreemprunts || 0
        }));
    },

    async saveStudent(student) {
        // API attend: {"id": "...", "nom": "...", "universite": "...", ...}
        return await this._fetch('sauvegarder_etudiant', {}, 'POST', student);
    },

    async deleteStudent(id) {
        // L'API attend {"id": ..., "source_bd": "..."}
        const students = await this.getStudents();
        const student = students.find(s => s.id == id);

        if (!student) throw new Error("Étudiant introuvable");

        return await this._fetch('supprimer_etudiant', {}, 'POST', {
            id: id,
            source_bd: student.universite
        });
    },

    // --- BOOKS ---
    async getAuthors() {
        return await this._fetch('auteurs');
    },

    async getBooks() {
        const raw = await this._fetch('ouvrages');
        return raw.map(b => ({
            ...b,
            id: b.IdOuv || b.idouv || b.id,
            titre: b.titre || b.Titre
        }));
    },

    async saveBook(book) {
        return await this._fetch('sauvegarder_ouvrage', {}, 'POST', book);
    },

    async deleteBook(id) {
        const books = await this.getBooks();
        const book = books.find(b => b.id == id);

        if (!book) throw new Error("Ouvrage introuvable");

        return await this._fetch('supprimer_ouvrage', {}, 'POST', {
            id: id,
            site: book.site
        });
    },

    // --- LOANS ---
    async getLoans() {
        // Return raw loans. Dashboard does the joining with students/books.
        const raw = await this._fetch('emprunts');
        return raw.map(l => ({
            ...l,
            idEtud: l.idEtud || l.IdEtud || l.idetud,
            idOuv: l.idOuv || l.IdOuv || l.idouv,
            site: l.site || l.site_ouvrage,
            univEtud: l.univ_etudiant
        }));
    },

    async addLoan(loan) {
        // API: {"id_etudiant": 10, "id_ouvrage": 5, "universite_etudiant": "UGB"}
        return await this._fetch('emprunt', {}, 'POST', {
            id_etudiant: loan.idEtud,
            id_ouvrage: loan.idOuv,
            universite_etudiant: loan.universite,
            date_emprunt: loan.date_emprunt
        });
    },

    async returnLoan(loanIdEtud, loanIdOuv) {
        return await this._fetch('retour', {}, 'POST', {
            id_etudiant: loanIdEtud,
            id_ouvrage: loanIdOuv
        });
    },

    // --- EMPLOYEES ---
    async getEmployees() {
        return await this._fetch('employes');
    },

    // --- SESSION & AUTH ---
    async login(id, universite) {
        // API: action=connexion, Body: {"id_connexion": int, "nom_connexion": string}
        try {
            const intId = parseInt(id, 10);
            if (isNaN(intId)) throw new Error("L'identifiant doit être un nombre entier.");

            // Connexion avec ID et UNIVERSITE (passée comme nom_connexion)
            const response = await this._fetch('connexion', {}, 'POST', {
                id_connexion: intId,
                nom_connexion: universite
            });

            if (response.error) {
                throw new Error("Identifiant ou Université incorrects.");
            }

            if (!response.user) {
                throw new Error("Réponse serveur incomplète.");
            }

            const userDB = response.user;

            // Si succès, on construit l'objet user
            const user = {
                id: intId,
                nom: userDB.nom,
                role: 'Authentifié',
                univ: universite,
                site: userDB.site || universite
            };

            localStorage.setItem('biblio_session', JSON.stringify(user));
            localStorage.setItem('selectedUniv', universite);
            return user;
        } catch (e) {
            console.error("Login Error:", e);
            throw e; // Propager l'erreur pour l'affichage
        }
    },

    getCurrentUser() {
        return JSON.parse(localStorage.getItem('biblio_session'));
    },

    logout() {
        localStorage.removeItem('biblio_session');
        window.location.href = 'login.html';
    }
};

DataService.init();
window.DataService = DataService;
