from flask import Flask, request, jsonify
import tensorflow as tf
import numpy as np
import cv2
import os

app = Flask(__name__)

# =============================
# LOAD MODEL
# =============================
# Ensure the model file is in the same directory or provide absolute path
MODEL_PATH = "brain_tumor_model.h5"
if os.path.exists(MODEL_PATH):
    model = tf.keras.models.load_model(MODEL_PATH)
    print("Model loaded successfully.")
else:
    print(f"Warning: Model file not found at {MODEL_PATH}")
    model = None

# ⚠️ MUST MATCH train_data.class_indices ORDER
classes = ['Normal', 'glioma_tumor', 'meningioma_tumor', 'pituitary_tumor']

# =============================
# IMAGE PREPROCESSING
# =============================
def preprocess_image(image_path):
    img = cv2.imread(image_path)
    img = cv2.resize(img, (224, 224))
    img = img / 255.0
    img = np.expand_dims(img, axis=0)
    return img

# =============================
# ROUTES
# =============================
@app.route("/predict", methods=["POST"])
def predict():
    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400
    
    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'No image selected'}), 400

    # Save temporarily
    temp_path = "temp_img.jpg"
    file.save(temp_path)

    try:
        if model is None:
             return jsonify({'error': 'Model not loaded'}), 500

        img = preprocess_image(temp_path)
        preds = model.predict(img)

        class_index = np.argmax(preds)
        prediction = classes[class_index]
        confidence = float(preds[0][class_index] * 100) # Convert to float for JSON serialization

        result = {
            'prediction': prediction,
            'confidence': f"{confidence:.2f}%"
        }
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

    return jsonify(result)

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "running", "model_loaded": model is not None})

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5001, debug=True)
