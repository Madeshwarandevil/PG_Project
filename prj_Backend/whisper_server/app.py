from flask import Flask, request, jsonify
from faster_whisper import WhisperModel
import os
import tempfile

app = Flask(__name__)
MODEL_NAME = os.environ.get('FASTER_WHISPER_MODEL', 'base')
COMPUTE_TYPE = os.environ.get('FASTER_WHISPER_COMPUTE_TYPE', 'int8')
model = WhisperModel(MODEL_NAME, compute_type=COMPUTE_TYPE)


@app.route('/transcribe', methods=['POST'])
def transcribe():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400

    uploaded_file = request.files['file']
    suffix = os.path.splitext(uploaded_file.filename or 'audio.webm')[1] or '.webm'

    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_audio:
        uploaded_file.save(temp_audio.name)
        temp_path = temp_audio.name

    try:
        segments, info = model.transcribe(temp_path)
        text = ' '.join(segment.text.strip() for segment in segments).strip()
        return jsonify({
            'text': text,
            'language': getattr(info, 'language', ''),
        })
    except Exception as error:
        return jsonify({'error': str(error)}), 500
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)


if __name__ == '__main__':
    app.run(host='127.0.0.1', port=8000)
