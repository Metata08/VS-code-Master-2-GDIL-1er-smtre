import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, ConfusionMatrixDisplay
import numpy as np
from collections import Counter
from scipy.spatial.distance import cosine, cityblock
import matplotlib
matplotlib.use('Agg')  # Utiliser un backend non-interactif
import matplotlib.pyplot as plt
import os

# --- Chargement et préparation des données ---
try:
    nom_colonnes = ["longueur_sepal", "largeur_sepal", "longueur_petal", "largeur_petal", "espece"]
    df = pd.read_csv("iris.data.csv", names=nom_colonnes, header=None)
    X = df.iloc[:, 0:4].values
    y = df["espece"].values
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42, stratify=y)
except FileNotFoundError:
    print("Erreur: 'iris.data.csv' non trouvé. Assurez-vous que le fichier est dans le même répertoire.")
    exit()

# --- Fonctions de base du k-NN (inchangées) ---
def type_distance(metric: str):
    if metric == "euclidienne":
        return lambda a, b: np.linalg.norm(a - b)
    elif metric == "cosinus":
        return lambda a, b: cosine(a, b)
    elif metric == "manhattan":
        return lambda a, b: cityblock(a, b)
    else:
        raise ValueError(f"Distance inconnue : {metric}")

def kvoisins(X_train, nouv_x, k, fonction_distance):
    distances = [(fonction_distance(nouv_x, x_train_point), idx) for idx, x_train_point in enumerate(X_train)]
    distances.sort(key=lambda t: t[0])
    top_k_idx = [idx for _, idx in distances[:k]]
    return top_k_idx

def predire_classe(y_train, top_k_idx):
    k_labels = y_train[top_k_idx]
    return Counter(k_labels).most_common(1)[0][0]

# --- Fonctions appelées par Flask ---

def train_and_evaluate(metric: str, k: int):
    """
    Entraîne, évalue, et retourne les métriques et les chemins des graphiques.
    """
    dist_func = type_distance(metric)
    y_pred = np.array([predire_classe(y_train, kvoisins(X_train, nouv_x, k, dist_func)) for nouv_x in X_test])
    
    acc = accuracy_score(y_test, y_pred)
    report = classification_report(y_test, y_pred, output_dict=True)

    # S'assurer que le dossier static existe
    if not os.path.exists('static'):
        os.makedirs('static')

    # --- Graphique 1 : Matrice de confusion ---
    cm = confusion_matrix(y_test, y_pred, labels=np.unique(y))
    disp = ConfusionMatrixDisplay(confusion_matrix=cm, display_labels=np.unique(y))
    fig, ax = plt.subplots(figsize=(6, 6))
    disp.plot(cmap='Blues', ax=ax, colorbar=True)
    ax.set_title(f"Matrice de confusion (k={k})")
    plt.tight_layout()
    cm_path = "static/cm.png"
    plt.savefig(cm_path)
    plt.close(fig)

    # --- Graphique 2 : Courbe d'erreur vs. k ---
    erreurs = []
    val_k = range(1, 16, 2)
    for kk in val_k:
        yp = np.array([predire_classe(y_train, kvoisins(X_train, nouv_x, kk, dist_func)) for nouv_x in X_test])
        erreurs.append(1 - accuracy_score(y_test, yp))
    
    fig, ax = plt.subplots()
    ax.plot(val_k, erreurs, marker='o', linestyle='--')
    ax.set_xlabel("Valeur de k")
    ax.set_ylabel("Taux d'erreur de test")
    ax.set_title(f"Taux d'erreur vs. k (distance {metric})")
    plt.tight_layout()
    error_curve_path = "static/error_curve.png"
    plt.savefig(error_curve_path)
    plt.close(fig)

    return acc, report, cm_path, error_curve_path

def predict_single(metric: str, k: int, input_data: np.ndarray):
    """
    Prédit la classe pour une seule nouvelle instance.
    """
    dist_func = type_distance(metric)
    voisins_idx = kvoisins(X_train, input_data, k, dist_func)
    prediction = predire_classe(y_train, voisins_idx)
    return prediction