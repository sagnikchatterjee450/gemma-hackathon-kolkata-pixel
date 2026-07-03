# RuralAI Teacher

RuralAI Teacher is a hackathon-ready learning platform for rural students. It combines a Kaggle-trained machine learning model, a Gemma-powered AI tutor, a FastAPI backend, and a modern Next.js dashboard.

This repository is being built incrementally. Phase 1 created the production-style project foundation. Phase 2 adds a usable web app shell and a Kaggle notebook workflow for the first student-success model.

## Current Status

Created:

- `frontend/`: Next.js 15 app with TypeScript and Tailwind CSS.
- `backend/`: FastAPI app foundation.
- `ml/`: Kaggle notebook workspace, data folder, and trained model output folder.
- `docs/`: beginner-friendly documentation.
- Root workspace files for running frontend and backend commands.

Added:

- A complete demo dashboard for students, teachers, AI tutoring, quizzes, offline sync, charts, and PDF reports.
- `ml/notebooks/ruralai_kaggle_student_success.ipynb` for Kaggle dataset download, model training, evaluation, and `.joblib` export.
- `docs/PHASE_2_KAGGLE.md` with Kaggle dataset and notebook instructions.

## Requirements

- Node.js 20.11 or newer
- npm 10 or newer
- Python 3.11 or newer

## Run The Frontend

```bash
npm install
npm run dev
```

The frontend runs at `http://localhost:3000`.

## Run The Backend

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
npm run backend:dev
```

The backend runs at `http://localhost:8000`.

## Run The Kaggle Notebook

Open this notebook in Kaggle or Jupyter:

```text
ml/notebooks/ruralai_kaggle_student_success.ipynb
```

The default dataset slug is:

```text
spscientist/students-performance-in-exams
```

The notebook exports:

```text
ml/models/ruralai_student_success_model.joblib
```

See [docs/PHASE_2_KAGGLE.md](docs/PHASE_2_KAGGLE.md) for dataset options and instructions.

## Project Structure

```text
ruralai-teacher/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   └── requirements.txt
├── docs/
│   ├── PHASE_1_SETUP.md
│   └── PHASE_2_KAGGLE.md
├── frontend/
│   ├── src/
│   │   └── app/
│   ├── public/
│   ├── next.config.ts
│   ├── package.json
│   ├── postcss.config.mjs
│   └── tsconfig.json
├── ml/
│   ├── data/
│   ├── models/
│   └── notebooks/
├── .gitignore
├── package.json
└── README.md
```

## What Each File Does

See [docs/PHASE_1_SETUP.md](docs/PHASE_1_SETUP.md) for a beginner-friendly explanation of every file and folder created in Phase 1.

See [docs/PHASE_2_KAGGLE.md](docs/PHASE_2_KAGGLE.md) for the Kaggle dataset and notebook workflow.
