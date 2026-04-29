import os
import xapian
from PyPDF2 import PdfReader

# Répertoires
docs_path = "documents"      # Dossier où tu mets tes fichiers TXT/PDF
db_path = "xapian_index"     # Dossier où Xapian stockera l'index

# Créer le dossier d'index si nécessaire
if not os.path.exists(db_path):
    os.mkdir(db_path)

# Ouvrir ou créer la base Xapian
db = xapian.WritableDatabase(db_path, xapian.DB_CREATE_OR_OPEN)

print("Indexation des documents...")

for filename in os.listdir(docs_path):
    filepath = os.path.join(docs_path, filename)
    if not os.path.isfile(filepath):
        continue

    content = ""
    if filename.lower().endswith(".txt"):
        with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
    elif filename.lower().endswith(".pdf"):
        try:
            reader = PdfReader(filepath)
            for page in reader.pages:
                content += page.extract_text() or ""
        except Exception as e:
            print(f"Erreur lors de la lecture de {filename}: {e}")
            continue
    else:
        # Ignorer les fichiers non supportés
        continue

    # Créer un document Xapian
    doc = xapian.Document()
    # Stocker nom du fichier + contenu
    doc.set_data(filename + "\n" + content[:1000])  # On stocke jusqu'à 1000 caractères pour aperçu

    # Indexation
    indexer = xapian.TermGenerator()
    stemmer = xapian.Stem("fr")
    indexer.set_stemmer(stemmer)
    indexer.set_document(doc)
    indexer.index_text(content)

    # Ajouter le document à la base
    db.add_document(doc)

print("Indexation terminée !")
