# Moteur de recherche de documents

Ce projet permet de rechercher des mots-clés dans des documents PDF et TXT à l'aide de **Xapian** et **Flask**.  
Il est conçu pour un contexte académique, afin de faciliter la recherche rapide dans des supports de cours, mémoires ou articles scientifiques.

---

## 1. Prérequis

- Python 3.10 ou supérieur
- Xapian (librairie Python)
- PyPDF2
- Pip (gestionnaire de packages Python)

---

## 2. Installation

1. Placer le dossier `projet-recherche-information/` sur votre machine.  

2. **Créer un environnement virtuel** (fortement recommandé) :

```bash
python3 -m venv venv
source venv/bin/activate  # sur Linux / macOS
venv\Scripts\activate     # sur Windows

    Installer les dépendances :

pip install -r requirements.txt

3. Préparer les documents

Placez tous vos fichiers PDF et TXT à indexer dans le dossier documents/.
4. Indexation des documents

Avant de lancer l’application web, créez l’index Xapian avec le script indexer.py :

python indexer.py

L’index sera automatiquement créé dans le dossier xapian_index/.
Le script lit chaque document et en extrait un aperçu pour l’affichage dans les résultats de recherche.
5. Lancer l’application web

Pour démarrer l’interface de recherche :

python app.py

Ouvrez votre navigateur et allez à l’adresse :

http://127.0.0.1:5000
