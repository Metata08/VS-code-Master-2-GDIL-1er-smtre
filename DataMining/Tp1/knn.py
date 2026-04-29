import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
import numpy as np
from collections import Counter
from scipy.spatial.distance import cosine, cityblock
import matplotlib
matplotlib.use('Agg')         
import matplotlib.pyplot as plt


nom_colonnes = ["longueur_sepal", "largeur_sepal",
                "longueur_petal", "largeur_petal", "espece"]
df = pd.read_csv("iris.data.csv", names=nom_colonnes, header=None)

X = df.iloc[:, 0:4].values
y = df["espece"].values
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42, stratify=y)

#fonction de distance
def type_distance(metric: str):
    if metric == "euclidienne":
        return lambda a, b: np.linalg.norm(a - b)
    elif metric == "cosinus":
        return lambda a, b: cosine(a, b)
    elif metric == "manhattan":
        return lambda a, b: cityblock(a, b)
    else:
        raise ValueError(f"Distance inconnue : {metric}")


def kvoisins(X_train, y_train, nouv_x, k, fonction_distance):
    distances = [(fonction_distance(nouv_x, x_train), idx)
                 for idx, x_train in enumerate(X_train)]
    distances.sort(key=lambda t: t[0])
    top_k_idx = [idx for _, idx in distances[:k]]
    return top_k_idx

def predire_classe(y_train, top_k_idx):
    k_labels = y_train[top_k_idx]
    return Counter(k_labels).most_common(1)[0][0]

def predire_knn(X_train, y_train, x_test, k, fonction_distance):
    preds = []
    for nouv_x in x_test:
        idx = kvoisins(X_train, y_train, nouv_x, k, fonction_distance)
        preds.append(predire_classe(y_train, idx))
    return np.array(preds)


def train_and_evaluate(metric: str, k: int):
    """Return accuracy, y_pred, and save two plots."""
    dist_func = type_distance(metric)
    y_pred = predire_knn(X_train, y_train, X_test, k, dist_func)
    acc = accuracy_score(y_test, y_pred)

    # Confusion matrix
    cm = confusion_matrix(y_test, y_pred, labels=np.unique(y))
    plt.figure()
    from sklearn.metrics import ConfusionMatrixDisplay
    disp = ConfusionMatrixDisplay(confusion_matrix=cm,
                                  display_labels=np.unique(y))
    disp.plot(cmap='Blues', colorbar=False)
    plt.title(f"Matrice de confusion – k = {k}, {metric}")
    plt.tight_layout()
    plt.savefig("static/cm.png")
    plt.close()

    # Error curve vs k (fixed metric)
    erreurs = []
    val_k = range(1, 17, 2)
    for kk in val_k:
        yp = predire_knn(X_train, y_train, X_test, kk, dist_func)
        erreurs.append(1 - accuracy_score(y_test, yp))
    plt.figure()
    plt.plot(val_k, erreurs, marker='o')
    plt.xlabel("k")
    plt.ylabel("Erreur de test")
    plt.title(f"Choix de k – distance {metric}")
    plt.tight_layout()
    plt.savefig("static/error_curve.png")
    plt.close()

    return acc, y_pred