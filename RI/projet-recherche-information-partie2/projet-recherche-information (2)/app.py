from flask import Flask, render_template_string, request
import xapian
import os

app = Flask(__name__)

db_path = 'xapian_index'
db = xapian.Database(db_path)

# Fonction pour extraire un extrait autour du mot-clé
def extraire_extrait(fichier, mot, longueur=200):
    chemin = os.path.join("documents", fichier)
    try:
        with open(chemin, "r", encoding="utf-8", errors="ignore") as f:
            contenu = f.read().lower()
        pos = contenu.find(mot.lower())
        if pos == -1:
            return contenu[:longueur] + ("..." if len(contenu) > longueur else "")
        debut = max(0, pos - longueur // 2)
        fin = min(len(contenu), pos + longueur // 2)
        return "..." + contenu[debut:fin] + "..."
    except:
        return ""

# HTML amélioré avec design moderne
HTML = """
<!doctype html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Recherche de documents</title>
  <style>
    body { 
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
        background-color: #f0f2f5; 
        margin: 40px; 
    }
    h1 { color: #2c3e50; }
    form { margin-bottom: 30px; }
    input[type=text] { width: 400px; padding: 10px; border-radius: 5px; border: 1px solid #ccc; }
    input[type=submit] { padding: 10px 15px; border-radius: 5px; border: none; background-color: #3498db; color: white; cursor: pointer; }
    input[type=submit]:hover { background-color: #2980b9; }
    .result { background-color: white; padding: 15px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
    .filename { font-weight: bold; color: #34495e; font-size: 1.1em; }
    .excerpt { margin-top: 5px; color: #555; white-space: pre-wrap; }
    .no-results { color: #e74c3c; font-weight: bold; }
  </style>
</head>
<body>
<h1>Moteur de recherche de documents</h1>
<form method="post">
  <input type="text" name="query" placeholder="Tapez un mot-clé" required>
  <input type="submit" value="Rechercher">
</form>

{% if results is not none %}
    {% if results %}
        <h2>Résultats :</h2>
        {% for file, excerpt in results %}
            <div class="result">
                <div class="filename">{{ file }}</div>
                <div class="excerpt">{{ excerpt }}</div>
            </div>
        {% endfor %}
    {% else %}
        <div class="no-results">Aucun document trouvé pour ce mot-clé.</div>
    {% endif %}
{% endif %}
</body>
</html>
"""

@app.route('/', methods=['GET', 'POST'])
def search():
    results = None
    if request.method == 'POST':
        query_str = request.form['query']
        qp = xapian.QueryParser()
        qp.set_database(db)
        qp.set_stemmer(xapian.Stem("fr"))
        query = qp.parse_query(query_str)
        enquire = xapian.Enquire(db)
        enquire.set_query(query)
        matches = enquire.get_mset(0, 20)  # Top 20 résultats

        seen = set()
        results = []
        for match in matches:
            doc = match.document
            filename = doc.get_data().decode('utf-8')  # Nom du fichier
            if filename not in seen:
                seen.add(filename)
                excerpt = extraire_extrait(filename, query_str)
                results.append((filename, excerpt))

    return render_template_string(HTML, results=results)

if __name__ == '__main__':
    app.run(debug=True)
