Faster-Whisper Local Server

1. Open PowerShell in this folder.
2. Create a virtual environment:
   python -m venv venv
3. Activate it:
   .\venv\Scripts\activate
4. Install packages:
   pip install -r requirements.txt
5. Start the server:
   python app.py

Optional environment variables:
- FASTER_WHISPER_MODEL=base
- FASTER_WHISPER_COMPUTE_TYPE=int8

The transcription endpoint will be:
http://127.0.0.1:8000/transcribe
