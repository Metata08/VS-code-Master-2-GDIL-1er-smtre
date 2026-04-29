import pandas as pd
import numpy as np
import joblib
import os
import matplotlib.pyplot as plt
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

# Configuration
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(BASE_DIR)
DATA_DIR = os.path.join(PROJECT_ROOT, 'data')
MODELS_DIR = os.path.join(PROJECT_ROOT, 'models')

def load_data(filename):
    path = os.path.join(DATA_DIR, filename)
    df = pd.read_csv(path)
    return df

def extract_meta_features(X, y, models):
    meta_features = []
    best_models = []
    
    # Get probabilities from all models
    probs = {}
    preds = {}
    for name, model in models.items():
        probs[name] = model.predict_proba(X)
        preds[name] = model.predict(X)
        
    n_samples = X.shape[0]
    model_names = list(models.keys())
    
    for i in range(n_samples):
        row_meta = []
        max_conf_correct = -1
        best_model_idx = -1
        
        for idx, name in enumerate(model_names):
            p = probs[name][i]
            # Meta-feature 1: Max Confidence
            conf_max = np.max(p)
            # Meta-feature 2: Margin
            margin = abs(p[0] - p[1])
            
            row_meta.extend([conf_max, margin])
            
            # Determine if this model is correct
            if y is not None:
                is_correct = (preds[name][i] == y.iloc[i])
                if is_correct:
                    if conf_max > max_conf_correct:
                        max_conf_correct = conf_max
                        best_model_idx = idx
        
        # Fallback
        if y is not None and best_model_idx == -1:
            max_conf = -1
            for idx, name in enumerate(model_names):
                conf = np.max(probs[name][i])
                if conf > max_conf:
                    max_conf = conf
                    best_model_idx = idx
                    
        meta_features.append(row_meta)
        if y is not None:
            best_models.append(best_model_idx)
            
    return np.array(meta_features), np.array(best_models) if y is not None else None

def main():
    print("Loading data...")
    test_df = load_data('datatest2.txt')
    
    feature_cols = ['Temperature', 'Humidity', 'Light', 'CO2', 'HumidityRatio']
    target_col = 'Occupancy'
    
    X_test = test_df[feature_cols]
    y_test = test_df[target_col]
    
    print("Loading models...")
    scaler = joblib.load(os.path.join(MODELS_DIR, 'scaler.joblib'))
    
    models = {}
    for name in ['DT', 'RF', 'SVM', 'NB']:
        models[name] = joblib.load(os.path.join(MODELS_DIR, f'{name}.joblib'))
        
    meta_model = joblib.load(os.path.join(MODELS_DIR, 'meta_model.joblib'))
    
    print("Preprocessing...")
    X_test_scaled = scaler.transform(X_test)
    
    # Calculate metrics for individual models
    results = {}
    
    print("Evaluating individual models...")
    for name, model in models.items():
        y_pred = model.predict(X_test_scaled)
        results[name] = {
            'Accuracy': accuracy_score(y_test, y_pred),
            'Precision': precision_score(y_test, y_pred),
            'Recall': recall_score(y_test, y_pred),
            'F1 Score': f1_score(y_test, y_pred)
        }
        
    # Evaluate Meta-Model
    print("Evaluating Meta-Model...")
    X_meta_test, _ = extract_meta_features(X_test_scaled, None, models)
    selected_model_indices = meta_model.predict(X_meta_test)
    
    final_predictions = []
    model_names = list(models.keys())
    test_preds_all = {name: model.predict(X_test_scaled) for name, model in models.items()}
    
    for i, model_idx in enumerate(selected_model_indices):
        model_name = model_names[model_idx]
        pred = test_preds_all[model_name][i]
        final_predictions.append(pred)
        
    final_predictions = np.array(final_predictions)
    
    results['Meta-Model'] = {
        'Accuracy': accuracy_score(y_test, final_predictions),
        'Precision': precision_score(y_test, final_predictions),
        'Recall': recall_score(y_test, final_predictions),
        'F1 Score': f1_score(y_test, final_predictions)
    }
    
    # Create DataFrame for easy plotting
    results_df = pd.DataFrame(results).T
    print("\nResults Summary:")
    print(results_df)
    
    # Plotting
    print("\nGenerating plot...")
    ax = results_df.plot(kind='bar', figsize=(12, 6), width=0.8)
    plt.title('Performance Comparison: Base Classifiers vs Meta-Model')
    plt.ylabel('Score')
    plt.xlabel('Model')
    plt.ylim(0.8, 1.0) # Zoom in on the top range as scores are high
    plt.legend(loc='lower right')
    plt.grid(axis='y', linestyle='--', alpha=0.7)
    plt.xticks(rotation=0)
    
    # Add value labels
    for container in ax.containers:
        ax.bar_label(container, fmt='%.3f', padding=3, fontsize=8)
        
    output_path = os.path.join(PROJECT_ROOT, 'metrics_comparison.png')
    plt.tight_layout()
    plt.savefig(output_path)
    print(f"Plot saved to {output_path}")

if __name__ == "__main__":
    main()
