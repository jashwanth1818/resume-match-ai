# ResumeMatch AI

ResumeMatch AI is a full-stack web application that analyzes a resume against a job description and provides a compatibility score, matching skills, missing skills, and resume improvement suggestions.

## Features

- User registration and login
- Resume PDF upload
- Job description input
- Resume-to-job compatibility analysis
- Technical skill matching
- Text similarity analysis
- Matching and missing skill identification
- Resume improvement suggestions
- Analysis history
- Detailed analysis reports
- Saved jobs tracker
- Profile management
- Account and notification settings
- Responsive React-based interface

## Tech Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Python
- Django
- Django REST Framework
- NLP-based resume analysis

### Database
- SQLite / Django database configuration

## Project Structure

```text
resume-match-ai/
│
├── backend/                 # Django project configuration
├── matcher/                 # Resume matching application
│   ├── models.py
│   ├── serializers.py
│   ├── views.py
│   ├── urls.py
│   ├── nlp_engine.py
│   └── utils.py
│
├── frontend/                # React frontend
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── resumes/                 # Resume-related files
├── manage.py
├── requirements.txt
└── .gitignore
```

## How It Works

1. The user uploads a resume in PDF format.
2. The user enters a job description.
3. ResumeMatch AI processes the resume and job description.
4. The application identifies relevant skills and compares them with the job requirements.
5. It calculates skill matching and text similarity.
6. The result displays an overall match score.
7. The application shows matching skills, missing skills, and improvement suggestions.
8. The analysis can be viewed later through Match History.

## Running the Project


# From the project root

# Create virtual environment
python -m venv venv

# Activate on Windows
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create a .env file in the project root

DB_NAME=your_database_name
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_HOST=127.0.0.1
DB_PORT=3306

# Apply migrations
python manage.py migrate

# Start Django backend
python manage.py runserver


### Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Then open the local URL shown by Vite in the terminal.

## Screenshots

### Login
![Login](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Resume Analysis
![Analyze](screenshots/analyze.png)

### Analysis Result
![Analysis Result](screenshots/analysis-result.png)

### Analysis Details
![Analysis Details](screenshots/analysis-details.png)

### Saved Jobs
![Saved Jobs](screenshots/saved-jobs.png)

### Match History
![Match History](screenshots/history.png)

### Profile
![Profile](screenshots/profile.png)

### Settings
![Settings](screenshots/settings.png)

### Database
- MySQL
- Environment-based database configuration

- - Django REST Framework
- Python
- Django
- MySQL database integration

## Project Goal

The goal of ResumeMatch AI is to help job seekers understand how closely their resume matches a target job description and identify skills or areas that can be improved before applying.

## Author

**JASWANTH ATTULURI**
