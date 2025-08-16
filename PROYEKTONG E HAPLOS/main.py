from flask import Flask, send_from_directory
import os

app = Flask(__name__, static_folder='.', static_url_path='')

@app.route('/')
def index():
    """Serve the main index.html page"""
    return send_from_directory('.', 'index.html')

@app.route('/<path:filename>')
def static_files(filename):
    """Serve static files (CSS, JS, etc.)"""
    return send_from_directory('.', filename)

if __name__ == '__main__':
    # Run the Flask app on all interfaces (0.0.0.0) and port 8080
    app.run(host='0.0.0.0', port=8080, debug=True)