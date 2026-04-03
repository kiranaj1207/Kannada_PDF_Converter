import os
import io
import time
from flask import Flask, request, jsonify, render_template, send_file
import docx
from fpdf import FPDF
from fpdf.enums import Align

# Set up paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__, 
            template_folder=os.path.join(BASE_DIR, '..', 'templates'), 
            static_folder=os.path.join(BASE_DIR, '..', 'static'))
FONTS_DIR = os.path.join(BASE_DIR, '..', 'fonts')
FONT_PATH = os.path.join(FONTS_DIR, "NotoSansKannada-Regular.ttf")

FONT_REGISTERED = False

def init_font():
    global FONT_REGISTERED
    if os.path.exists(FONT_PATH):
        try:
            # We don't need to register it globally with fpdf2
            FONT_REGISTERED = True
            print("Successfully located Noto Sans Kannada font")
        except Exception as e:
            print(f"Error accessing font: {e}")
    else:
        print(f"Warning: Font not found at {FONT_PATH}. Please run font_downloader.py first.")

setup_done = False

@app.before_request
def setup():
    global setup_done
    if not setup_done:
        init_font()
        setup_done = True

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/extract', methods=['POST'])
def extract_text():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    
    file = request.files['file']
    if not file.filename.endswith('.docx'):
        return jsonify({'error': 'Invalid file format. Please upload a .docx file'}), 400
    
    try:
        doc = docx.Document(file)
        full_text = []
        for para in doc.paragraphs:
            if para.text.strip():
                full_text.append(para.text)
        return jsonify({'text': '\n'.join(full_text)})
    except Exception as e:
        return jsonify({'error': f"Failed to read Word document: {str(e)}"}), 500

@app.route('/api/convert', methods=['POST'])
def convert_to_pdf():
    data = request.json
    if not data or 'text' not in data:
        return jsonify({'error': 'No text provided'}), 400

    text = data['text']
    
    try:
        # Generate PDF in memory
        pdf = FPDF()
        pdf.add_page()
        pdf.set_auto_page_break(auto=True, margin=15)
        
        # Explicitly enable text shaping to fix Kannada ligature rendering
        if hasattr(pdf, 'set_text_shaping'):
            pdf.set_text_shaping(True)

        
        # Use our Kannada font
        if FONT_REGISTERED:
            pdf.add_font("NotoSansKannada", fname=FONT_PATH)
            pdf.set_font("NotoSansKannada", size=12)
        else:
            pdf.set_font("Helvetica", size=12)
        
        # Split text by newlines and create a paragraph for each.
        paragraphs = text.split('\n')
        for para_text in paragraphs:
            if para_text.strip():
                pdf.multi_cell(w=0, h=8, text=para_text.strip(), align=Align.L)
                pdf.ln(2) # Add a bit of space between paragraphs
            else:
                pdf.ln(6)
                
        # Build the PDF
        pdf_bytes = pdf.output()
        buffer = io.BytesIO(pdf_bytes)
        buffer.seek(0)
        
        filename = f"Kannada_Converted_{int(time.time())}.pdf"
        
        return send_file(
            buffer,
            as_attachment=True,
            download_name=filename,
            mimetype='application/pdf'
        )
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': f"PDF Generation Failed: {str(e)}"}), 500

if __name__ == '__main__':
    # Initialize font immediately when run
    init_font()
    app.run(debug=True, host='127.0.0.1', port=5000)
