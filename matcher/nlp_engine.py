import re

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


# ---------------------------------------------------------
# Skill Dictionary
# ---------------------------------------------------------

SKILL_ALIASES = {
    "python": ["python"],
    "java": ["java"],
    "javascript": ["javascript", "js"],
    "typescript": ["typescript", "ts"],

    "html": ["html", "html5"],
    "css": ["css", "css3"],
    "react": ["react", "react.js", "reactjs"],
    "angular": ["angular", "angular.js", "angularjs"],
    "vue": ["vue", "vue.js", "vuejs"],

    "django": ["django"],
    "flask": ["flask"],
    "fastapi": ["fastapi"],
    "node.js": ["node.js", "nodejs", "node"],
    "express": ["express", "express.js"],

    "rest api": [
        "rest api",
        "rest apis",
        "restful api",
        "restful apis",
        "rest-api"
    ],

    "api": ["api", "apis"],

    "mysql": ["mysql"],
    "postgresql": ["postgresql", "postgres"],
    "mongodb": ["mongodb", "mongo db"],
    "sql": ["sql"],

    "git": ["git"],
    "github": ["github"],
    "gitlab": ["gitlab"],

    "docker": ["docker"],
    "kubernetes": ["kubernetes", "k8s"],
    "aws": ["aws", "amazon web services"],
    "azure": ["azure"],
    "gcp": ["gcp", "google cloud"],

    "machine learning": [
        "machine learning",
        "machine-learning"
    ],

    "deep learning": [
        "deep learning",
        "deep-learning"
    ],

    "nlp": [
        "nlp",
        "natural language processing"
    ],

    "generative ai": [
        "generative ai",
        "generative artificial intelligence",
        "gen ai"
    ],

    "tensorflow": ["tensorflow"],
    "pytorch": ["pytorch"],
    "scikit-learn": [
        "scikit-learn",
        "sklearn"
    ],

    "numpy": ["numpy"],
    "pandas": ["pandas"],

    "power bi": [
        "power bi",
        "powerbi"
    ],

    "data structures": [
        "data structures",
        "data structure"
    ],

    "algorithms": [
        "algorithms",
        "algorithm"
    ],

    "oop": [
        "oop",
        "object oriented programming",
        "object-oriented programming"
    ],

    "crud": [
        "crud",
        "crud operations"
    ],

    "unit testing": [
        "unit testing",
        "unit tests"
    ],

    "pytest": ["pytest"],

    "c++": ["c++"],
    "c": ["c"],

    "spring boot": [
        "spring boot",
        "springboot"
    ],

    "php": ["php"],
}


# ---------------------------------------------------------
# Parent / Generic Skill Relationships
# ---------------------------------------------------------

GENERIC_SKILLS = {
    "api": ["rest api"],
    "sql": ["mysql", "postgresql"],
}


# If a specific technology is detected,
# the generic skill should not be counted separately.

SKILL_PRIORITY = [
    "rest api",
    "mysql",
    "postgresql",
    "mongodb",
    "node.js",
    "react",
    "angular",
    "vue",
]


# ---------------------------------------------------------
# Skill-Specific Suggestions
# ---------------------------------------------------------

SKILL_SUGGESTIONS = {

    # Programming
    "python":
        "Highlight Python-based projects, automation work, or backend development to demonstrate practical Python experience.",

    "java":
        "Showcase a Java project or backend application that demonstrates object-oriented programming and Java development skills.",

    "javascript":
        "Highlight JavaScript functionality you implemented in frontend applications, including interactive features and API integration.",

    "typescript":
        "Consider adding a TypeScript-based project to demonstrate experience with typed JavaScript development.",


    # Frontend
    "html":
        "Highlight your experience building structured web pages using semantic HTML and responsive layouts.",

    "css":
        "Showcase responsive UI work and mention CSS techniques used to create clean and user-friendly interfaces.",

    "react":
        "Add a React project that demonstrates components, state management, API integration, and reusable UI development.",

    "angular":
        "Consider showcasing an Angular application demonstrating components, services, routing, and API integration.",

    "vue":
        "Consider adding a Vue.js project demonstrating component-based frontend development and API integration.",


    # Backend
    "django":
        "Highlight Django applications you built, especially projects involving REST APIs, database operations, authentication, or backend logic.",

    "flask":
        "Showcase Flask-based applications or REST APIs that demonstrate backend development and database integration.",

    "fastapi":
        "Consider adding a FastAPI project demonstrating REST endpoint development, request validation, and backend integration.",

    "node.js":
        "Showcase a Node.js backend project demonstrating server-side development, API creation, and database connectivity.",

    "express":
        "Consider highlighting an Express.js API project with routing, middleware, validation, and database integration.",

    "rest api":
        "Highlight REST API development by mentioning endpoints, HTTP methods, request validation, and frontend-backend integration.",

    "api":
        "Showcase practical API integration or development experience, such as consuming third-party APIs or building backend endpoints.",


    # Databases
    "mysql":
        "Highlight MySQL experience by mentioning database design, SQL queries, joins, CRUD operations, and application integration.",

    "postgresql":
        "Consider adding PostgreSQL experience through a project involving relational database design, SQL queries, and application integration.",

    "mongodb":
        "Showcase a MongoDB-based project demonstrating document-oriented data modeling and application integration.",

    "sql":
        "Strengthen your database profile by highlighting SQL queries, joins, aggregation, subqueries, and relational database design.",


    # Version control
    "git":
        "Mention practical Git usage such as branching, commits, merging, and version control in your development projects.",

    "github":
        "Highlight your GitHub projects and explain how you used Git for version control, collaboration, and source-code management.",

    "gitlab":
        "Consider mentioning GitLab usage for source-code management, collaboration, and software development workflows.",


    # Cloud / DevOps
    "docker":
        "Demonstrate containerization skills by adding a Dockerized application and mentioning how the project was packaged and run.",

    "kubernetes":
        "Consider showcasing Kubernetes experience through container orchestration, deployments, services, or a practical cloud project.",

    "aws":
        "Highlight AWS experience by mentioning a project deployed using relevant AWS services or practical cloud-based development.",

    "azure":
        "Consider showcasing an application deployed or integrated with Microsoft Azure services.",

    "gcp":
        "Highlight Google Cloud experience by mentioning relevant cloud services or a project deployed using GCP.",


    # AI / ML
    "machine learning":
        "Add a machine learning project describing data preprocessing, model training, evaluation, and the problem you solved.",

    "deep learning":
        "Consider showcasing a deep learning project and mention the model architecture, dataset, training process, and evaluation results.",

    "nlp":
        "Highlight an NLP project involving text preprocessing, feature extraction, classification, similarity analysis, or language processing.",

    "generative ai":
        "Showcase a Generative AI project and describe the model or API used, the problem solved, and how users interacted with the system.",

    "tensorflow":
        "Consider adding a TensorFlow project demonstrating model development, training, evaluation, and practical application.",

    "pytorch":
        "Showcase a PyTorch-based machine learning or deep learning project with model training and evaluation details.",

    "scikit-learn":
        "Highlight practical scikit-learn usage by mentioning preprocessing, model training, evaluation, and the machine learning problem addressed.",

    "numpy":
        "Mention NumPy usage for numerical computing, array operations, data preparation, or machine learning workflows.",

    "pandas":
        "Highlight Pandas experience through data cleaning, transformation, exploratory analysis, and dataset preparation.",


    # Data / BI
    "power bi":
        "Showcase a Power BI dashboard and mention data cleaning, visualization, KPIs, and insights generated from the dataset.",


    # DSA / Programming fundamentals
    "data structures":
        "Highlight practical Data Structures experience by mentioning arrays, linked lists, stacks, queues, trees, or other structures used in problem solving.",

    "algorithms":
        "Showcase algorithmic problem-solving experience and mention techniques such as searching, sorting, recursion, or optimization.",

    "oop":
        "Highlight object-oriented programming through projects that use classes, inheritance, encapsulation, abstraction, or polymorphism.",


    # Software development
    "crud":
        "Demonstrate CRUD experience by mentioning how your application creates, reads, updates, and deletes records through APIs or database operations.",

    "unit testing":
        "Add unit testing experience by mentioning test cases, automated testing, assertions, and the components or APIs you tested.",

    "pytest":
        "Consider showcasing Pytest usage through automated tests for Python functions, APIs, or application components.",


    # Languages / frameworks
    "c++":
        "Highlight C++ programming experience through algorithmic problem solving or a practical C++ project.",

    "c":
        "Showcase C programming experience through systems programming, data structures, or practical programming projects.",

    "spring boot":
        "Consider adding a Spring Boot project demonstrating REST APIs, backend development, database integration, and Java-based application development.",

    "php":
        "Showcase a PHP-based web application demonstrating backend logic, database integration, and server-side development.",
}


# ---------------------------------------------------------
# Text Cleaning
# ---------------------------------------------------------

def clean_text(text):
    """
    Normalize text for NLP processing.
    """

    if not text:
        return ""

    text = text.lower()

    text = text.replace("/", " ")
    text = text.replace("-", " ")

    text = re.sub(
        r"[^a-z0-9+#.\s]",
        " ",
        text
    )

    text = re.sub(
        r"\s+",
        " ",
        text
    )

    return text.strip()


# ---------------------------------------------------------
# Skill Detection
# ---------------------------------------------------------

def contains_skill(text, skill_variations):
    """
    Check whether a skill or one of its aliases
    exists in the text.
    """

    for variation in skill_variations:

        variation = variation.lower().strip()

        escaped = re.escape(variation)

        pattern = (
            rf"(?<![a-z0-9])"
            rf"{escaped}"
            rf"(?![a-z0-9])"
        )

        if re.search(pattern, text):
            return True

    return False


# ---------------------------------------------------------
# Skill Extraction
# ---------------------------------------------------------

def extract_skills(text):
    """
    Extract normalized skills from text.
    """

    cleaned = clean_text(text)

    found_skills = []

    for skill, variations in SKILL_ALIASES.items():

        if contains_skill(
            cleaned,
            variations
        ):
            found_skills.append(skill)

    # Remove generic skills when their
    # specific technology is already present.

    found_set = set(found_skills)

    for generic_skill, specific_skills in GENERIC_SKILLS.items():

        if generic_skill not in found_set:
            continue

        for specific_skill in specific_skills:

            if specific_skill in found_set:
                found_set.discard(
                    generic_skill
                )
                break

    return sorted(found_set)


# ---------------------------------------------------------
# Skill Matching
# ---------------------------------------------------------

def calculate_skill_match(
    resume_skills,
    job_skills
):
    """
    Calculate percentage of required job skills
    found in the resume.
    """

    if not job_skills:
        return 0.0

    resume_set = set(resume_skills)
    job_set = set(job_skills)

    matching = resume_set.intersection(
        job_set
    )

    score = (
        len(matching) /
        len(job_set)
    ) * 100

    return round(
        score,
        2
    )


# ---------------------------------------------------------
# Text Similarity
# ---------------------------------------------------------

def calculate_text_similarity(
    resume_text,
    job_description
):
    """
    Calculate text similarity using:

    TF-IDF
    +
    Cosine Similarity
    """

    resume_text = clean_text(
        resume_text
    )

    job_description = clean_text(
        job_description
    )

    if not resume_text or not job_description:
        return 0.0

    try:

        documents = [
            resume_text,
            job_description
        ]

        vectorizer = TfidfVectorizer(
            stop_words="english",
            ngram_range=(1, 2)
        )

        tfidf_matrix = vectorizer.fit_transform(
            documents
        )

        similarity = cosine_similarity(
            tfidf_matrix[0:1],
            tfidf_matrix[1:2]
        )[0][0]

        return round(
            similarity * 100,
            2
        )

    except ValueError:
        return 0.0


# ---------------------------------------------------------
# Suggestions
# ---------------------------------------------------------

def generate_suggestions(
    missing_skills
):
    """
    Generate intelligent, skill-specific
    resume improvement suggestions.
    """

    suggestions = []

    for skill in missing_skills:

        suggestion = SKILL_SUGGESTIONS.get(
            skill
        )

        if suggestion:
            suggestions.append(
                suggestion
            )

        else:
            # Fallback for skills added to the
            # dictionary in the future.
            suggestions.append(
                f"Consider adding practical "
                f"{skill} experience through a relevant "
                f"project, internship, or technical assignment."
            )

    if not suggestions:

        suggestions.append(
            "Your resume covers the key skills "
            "identified in this job description. "
            "Consider strengthening the impact of your "
            "project descriptions with measurable results."
        )

    return suggestions


# ---------------------------------------------------------
# Main Analysis
# ---------------------------------------------------------

def analyze_resume(
    resume_text,
    job_description
):

    # Extract skills
    resume_skills = extract_skills(
        resume_text
    )

    job_skills = extract_skills(
        job_description
    )

    # Matching skills
    matching_skills = sorted(
        set(resume_skills).intersection(
            set(job_skills)
        )
    )

    # Missing skills
    missing_skills = sorted(
        set(job_skills) -
        set(resume_skills)
    )

    # Skill score
    skill_score = calculate_skill_match(
        resume_skills,
        job_skills
    )

    # Text similarity
    similarity_score = calculate_text_similarity(
        resume_text,
        job_description
    )

    # Final score
    match_score = (
        (skill_score * 0.70) +
        (similarity_score * 0.30)
    )

    match_score = round(
        min(match_score, 100),
        2
    )

    # Suggestions
    suggestions = generate_suggestions(
        missing_skills
    )

    return {
        "match_score": match_score,
        "skill_score": skill_score,
        "similarity_score": similarity_score,
        "resume_skills": resume_skills,
        "job_skills": job_skills,
        "matching_skills": matching_skills,
        "missing_skills": missing_skills,
        "suggestions": suggestions,
    }