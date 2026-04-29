from flask import Flask, render_template, request, url_for
import numpy as np
import time

#  fonctions de logique ML
from knn_logic import train_and_evaluate, predict_single

app = Flask(__name__)

# Désactiver le cache pour les fichiers statiques pour que les graphiques se mettent à jour
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0 

@app.route('/', methods=['GET'])
def index():
    
    return render_template('index.html')

@app.route('/evaluate', methods=['POST'])
def evaluate():
    # Gère l'évaluation et affiche les résultats
    k_value = int(request.form['k_value'])
    metric = request.form['metric']

    accuracy, report, cm_path, error_path = train_and_evaluate(metric, k_value)

    # Ajouter un timestamp pour forcer le rechargement des images
    timestamp = int(time.time())
    
    return render_template(
        'results.html',
        k=k_value,
        metric=metric,
        accuracy=f"{accuracy*100:.2f}%",
        report=report,
        cm_path=f"{cm_path}?v={timestamp}",
        error_path=f"{error_path}?v={timestamp}"
    )

@app.route('/predict', methods=['POST'])
def predict():
    """Gère une prédiction en direct et ré-affiche la page de résultats avec la prédiction."""
    try:
        # Récupérer les paramètres du modèle (transmis par champs cachés)
        k_value = int(request.form['k_value'])
        metric = request.form['metric']
        
        # Récupérer les données de la fleur
        input_data = np.array([
            float(request.form['sepal_length']),
            float(request.form['sepal_width']),
            float(request.form['petal_length']),
            float(request.form['petal_width'])
        ])

        # Obtenir la prédiction
        prediction = predict_single(metric, k_value, input_data)

        # Re-générer les résultats d'évaluation pour ré-afficher la page complète
        accuracy, report, cm_path, error_path = train_and_evaluate(metric, k_value)
        timestamp = int(time.time())

        return render_template(
            'results.html',
            k=k_value,
            metric=metric,
            accuracy=f"{accuracy*100:.2f}%",
            report=report,
            cm_path=f"{cm_path}?v={timestamp}",
            error_path=f"{error_path}?v={timestamp}",
            # Ajouter les informations de la prédiction
            prediction_result=prediction,
            input_data=input_data
        )
    except (ValueError, KeyError):
        return "Erreur de saisie des données. Veuillez vérifier les valeurs.", 400

if __name__ == '__main__':
    app.run(debug=True)