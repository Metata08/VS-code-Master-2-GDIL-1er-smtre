from flask import Flask, render_template, request
import joblib
import numpy as np
import os

app = Flask(__name__)

# Load models
MODELS_DIR = 'models'
scaler = joblib.load(os.path.join(MODELS_DIR, 'scaler.joblib'))
models = {
    'DT': joblib.load(os.path.join(MODELS_DIR, 'DT.joblib')),
    'RF': joblib.load(os.path.join(MODELS_DIR, 'RF.joblib')),
    'SVM': joblib.load(os.path.join(MODELS_DIR, 'SVM.joblib')),
    'NB': joblib.load(os.path.join(MODELS_DIR, 'NB.joblib'))
}
meta_model = joblib.load(os.path.join(MODELS_DIR, 'meta_model.joblib'))
model_names = list(models.keys())

@app.route('/', methods=['GET', 'POST'])
def index():
    result = None
    if request.method == 'POST':
        try:
            # Get features
            features = [
                float(request.form['Temperature']),
                float(request.form['Humidity']),
                float(request.form['Light']),
                float(request.form['CO2']),
                float(request.form['HumidityRatio'])
            ]
            
            # Preprocess
            features_array = np.array([features])
            features_scaled = scaler.transform(features_array)
            
            # 1. Get predictions and meta-features from base models
            probs = {}
            preds = {}
            row_meta = []
            
            # We need to maintain the same order as training: DT, RF, SVM, NB
            # The dictionary insertion order is preserved in Python 3.7+, but let's be explicit if needed.
            # In analysis.py: models = {'DT': ..., 'RF': ..., 'SVM': ..., 'NB': ...}
            # Here we loaded them into a dict, so iterating keys should be fine if order matches.
            # Let's rely on the list `model_names` which comes from `models.keys()`.
            
            # Wait, `model_names` order must match the order used in `analysis.py`.
            # In analysis.py: models = {'DT':..., 'RF':..., 'SVM':..., 'NB':...}
            # Here: models = {'DT':..., 'RF':..., 'SVM':..., 'NB':...}
            # So the order is consistent.
            
            for name in model_names:
                model = models[name]
                p = model.predict_proba(features_scaled)[0]
                pred = model.predict(features_scaled)[0]
                
                probs[name] = p
                preds[name] = pred
                
                # Meta-features
                conf_max = np.max(p)
                margin = abs(p[0] - p[1])
                row_meta.extend([conf_max, margin])
            
            # 2. Meta-Model Prediction
            meta_features = np.array([row_meta])
            selected_model_idx = meta_model.predict(meta_features)[0]
            selected_model_name = model_names[selected_model_idx]
            
            # 3. Final Result
            final_prediction = preds[selected_model_name]
            final_confidence = np.max(probs[selected_model_name])
            
            result = {
                'prediction': 'Occupied' if final_prediction == 1 else 'Empty',
                'confidence': f"{final_confidence*100:.2f}%",
                'selected_model': selected_model_name,
                'details': {name: ('Occupied' if preds[name]==1 else 'Empty') for name in model_names}
            }
            
        except Exception as e:
            result = {'error': str(e)}

    return render_template('index.html', result=result)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
