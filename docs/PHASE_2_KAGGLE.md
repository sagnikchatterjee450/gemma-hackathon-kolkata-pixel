# Phase 2 - Kaggle Dataset and Notebook Workflow

This phase prepares the machine learning workflow for RuralAI Teacher.

## Recommended Kaggle Datasets

Start with one tabular education dataset so the first model can be trained quickly during the hackathon.

Recommended options:

- `spscientist/students-performance-in-exams`
  - Small and fast.
  - Good for a first student performance classifier.
  - Useful features include gender, parental education, lunch, test preparation, and exam scores.
- `lainguyn123/student-performance-factors`
  - Larger feature set for study habits, attendance, parental involvement, and tutoring access.
  - Better for a more realistic risk prediction demo if available in your Kaggle account.
- `rabieelkharoua/students-performance-dataset`
  - Another useful student performance dataset with broader academic and demographic signals.

Always check each dataset license and column meanings on Kaggle before using it in a public demo.

## Notebook

The main notebook is:

```text
ml/notebooks/ruralai_kaggle_student_success.ipynb
```

It does the full first ML pass:

1. Downloads a Kaggle dataset with `kagglehub`.
2. Finds the CSV file.
3. Builds a student-success target.
4. Trains a scikit-learn pipeline.
5. Evaluates the model.
6. Exports a `.joblib` model bundle.

## Running In Kaggle

1. Open Kaggle.
2. Create a new notebook.
3. Add the dataset to the notebook from the right sidebar, or let `kagglehub` download it.
4. Upload or paste `ml/notebooks/ruralai_kaggle_student_success.ipynb`.
5. Run all cells.
6. Download `ruralai_student_success_model.joblib` from notebook output.
7. Put the file in:

```text
ml/models/ruralai_student_success_model.joblib
```

## Running Locally

Install ML dependencies:

```bash
pip3 install -r backend/requirements.txt
pip3 install kagglehub notebook
```

Then start Jupyter from the repo root:

```bash
jupyter notebook ml/notebooks/ruralai_kaggle_student_success.ipynb
```

If Kaggle credentials are required locally, create an API token in Kaggle account settings and place `kaggle.json` in your local Kaggle config folder.

## Output Contract

The notebook exports a model bundle shaped like this:

```python
{
    "model": trained_pipeline,
    "features": feature_column_names,
    "target": target_column_name,
    "dataset_slug": kaggle_dataset_slug,
    "metrics": evaluation_metrics
}
```

The backend can later load this bundle with `joblib.load(...)` and expose predictions through a FastAPI route.
