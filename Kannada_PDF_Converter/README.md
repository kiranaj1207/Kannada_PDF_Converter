# Kannada Safe PDF Converter System

A production-ready full-stack web application for beautifully converting extracted Kannada text from Word Documents (`.docx`) or manual input into highly-formatted, Unicode-safe PDFs using the Noto Sans Kannada font.

## Features
- **Word Extraction:** Upload `.docx` files and perfectly extract Kannada text natively.
- **True Unicode PDF:** Accurately embeds `NotoSansKannada` into the generated PDFs using fpdf2 and Harfbuzz so complex Kannada ligatures and characters don't break.
- **Premium UI:** Glassmorphism UI, smooth animations, toaster notifications, and drag-and-drop.
- **History Viewer:** Automatically remembers your recent conversions on the client side.

## Project Structure
```
Kannada_PDF_Converter/
├── backend/
│   ├── app.py                  # Main Flask Web Service & API endpoints
│   ├── font_downloader.py      # Utility to fetch required Noto Sans fonts
│   └── requirements.txt        # Python dependencies
├── static/
│   ├── css/
│   │   └── style.css           # Premium Vanilla CSS properties 
│   └── js/
│       └── script.js           # Frontend interactions & API bindings
├── templates/
│   └── index.html              # Core application layout
├── fonts/                      # Auto-generated on setup (holds TTF)
└── README.md                   # This instruction file
```

## Setup & Running Locally

1. **Pre-requisites:** Ensure Python 3.8+ is installed on your machine.
2. **Navigate into the backend folder:**
   ```bash
   cd backend
   ```
3. **Install Dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
4. **Download Required Font:** 
   This ensures the PDF generator can embed the exact font needed for Kannada Unicode matching.
   ```bash
   python font_downloader.py
   ```
5. **Run the Application Server:**
   ```bash
   python app.py
   ```
6. **Open in Browser:**
   Visit `http://127.0.0.1:5000` to start using the software.

## Notes for College Submission
This project exhibits modern Full-Stack knowledge:
* DOM manipulation using Vanilla JS.
* Advanced PDF generation and Complex Text Layout (CTL) handling with fpdf2.
* Handling RESTful APIs through Python Flask.
* State management for histories using LocalStorage.
