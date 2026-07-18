# Learn2Earn Redesigned Demo

## Files

- `index.html`: new app shell, navigation and chatbot markup.
- `styles.css`: full responsive dark design.
- `theme-light.css`: light theme overrides.
- `app.js`: original demo logic with the new Learn2Earn dashboard and branding.
- `chatbot.js`: local chatbot frontend.
- `data.js`: demo courses, quizzes, jobs and market offers.
- `gemini_demo.py`: secure Flask + Gemini backend.

## 1. Add the logo

Put your logo in this folder with the exact name:

```text
logo.jpg
```

## 2. Prepare the Python backend

On Windows PowerShell:

```powershell
cd path\to\learn2earn_redesign
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `.env` and replace `PASTE_YOUR_NEW_KEY_HERE` with a newly generated Gemini API key.

Start the chatbot API:

```powershell
python gemini_demo.py
```

The API runs at:

```text
http://127.0.0.1:5050
```

Test it in the browser:

```text
http://127.0.0.1:5050/health
```

## 3. Start the frontend

Open a second terminal in the same folder:

```powershell
python -m http.server 5500
```

Then open:

```text
http://127.0.0.1:5500
```

Do not open `index.html` directly with `file://`; a local web server is more reliable for API calls and embedded content.
