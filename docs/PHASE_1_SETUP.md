# Phase 1 — Project Setup

This phase creates the foundation for the RuralAI Teacher project.

## Folder Structure

### Root Files

#### `package.json`

This is the root Node.js workspace file. It lets you run common commands from the main project folder.

Important scripts:

- `npm run dev`: starts the Next.js frontend.
- `npm run build`: builds the frontend for production.
- `npm run start`: starts the production frontend after building.
- `npm run lint`: checks frontend code quality.
- `npm run backend:dev`: starts the FastAPI backend with auto-reload.

#### `.gitignore`

This tells Git which generated or private files should not be committed, such as:

- `node_modules/`
- `.venv/`
- `.next/`
- `.env`
- downloaded Kaggle datasets
- trained model files

#### `README.md`

This is the main guide for the project. It explains what the project is, how to run it, and where each major folder lives.

## Frontend Files

### `frontend/package.json`

This file defines the Next.js app and its dependencies.

Key dependencies:

- `next`: the React framework used for the web app.
- `react` and `react-dom`: the UI library.
- `framer-motion`: animations for a polished dashboard.
- `recharts`: charts for progress and analytics.
- `lucide-react`: clean icons for buttons and navigation.
- `jspdf`: PDF generation for student reports.

### `frontend/src/app/layout.tsx`

This is the root layout for every frontend page. It defines the HTML shell, metadata, and global styles.

### `frontend/src/app/page.tsx`

This is the first page students see. In Phase 1 it is a simple project landing screen. In Phase 6 it will become the complete education dashboard.

### `frontend/src/app/globals.css`

This file imports Tailwind CSS and defines basic theme colors for the app.

### `frontend/next.config.ts`

This is the Next.js configuration file. It is intentionally small because the app does not need custom build behavior yet.

### `frontend/postcss.config.mjs`

Tailwind CSS runs through PostCSS. This file connects Tailwind to the frontend build system.

### `frontend/tsconfig.json`

This configures TypeScript so the frontend can catch mistakes before the app runs.

### `frontend/eslint.config.mjs`

This configures ESLint so the project can catch common code quality issues.

### `frontend/public/`

This folder stores static files like images, icons, and offline assets. It is empty for now except for a keep file.

## Backend Files

### `backend/requirements.txt`

This lists the Python packages needed by the backend.

Key dependencies:

- `fastapi`: builds the API.
- `uvicorn`: runs the API locally.
- `pydantic`: validates request and response data.
- `joblib`: loads the Kaggle-trained ML model.
- `pandas`, `numpy`, and `scikit-learn`: support ML predictions.
- `httpx`: helps call external AI services such as Gemma APIs later.

### `backend/app/main.py`

This is the FastAPI entry point. It creates the API app and defines a simple health-check route at `GET /`.

### `backend/app/api/`

This folder will contain API route files in later phases.

### `backend/app/core/`

This folder will contain configuration, environment settings, and app-wide utilities.

### `backend/app/models/`

This folder will contain Python objects for ML model loading and prediction helpers.

### `backend/app/schemas/`

This folder will contain Pydantic request and response schemas.

### `backend/app/services/`

This folder will contain business logic such as study-plan generation, Gemma calls, quiz generation, and progress tracking.

## Machine Learning Files

### `ml/notebooks/`

This folder will store the complete Kaggle notebook in Phase 3.

### `ml/data/`

This folder is for local copies of Kaggle data. Dataset files are ignored by Git because they can be large.

### `ml/models/`

This folder is where the trained model file will go after Kaggle training.

## Documentation Files

### `docs/PHASE_1_SETUP.md`

This document explains everything created in Phase 1 for a beginner.

More documentation will be added in later phases, including Kaggle setup, architecture, API docs, deployment, and demo scripts.
