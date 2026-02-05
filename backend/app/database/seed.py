"""Seed initial data (e.g. default users)."""
from sqlalchemy import select

from app.database.sqlite import AsyncSessionLocal
from app.models.sqlite_models import UserDetail, Job

SEED_USERS = [
    {"userName": "user1", "password": "pass123", "first_name": "User", "last_name": "One", "privilege": "Candidate"},
    {"userName": "admin", "password": "pass123", "first_name": "Admin", "last_name": "User", "privilege": "admin"},
    {"userName": "recruiter", "password": "pass123", "first_name": "Recruiter", "last_name": "User", "privilege": "Recruiter"},
]

SEED_JOBS = [
    {"title": "Senior Software Engineer", "department": "Engineering", "description": "We are looking for a Senior Software Engineer to join our growing team. You will be responsible for designing, developing, and maintaining scalable web applications. Experience with Python, React, and cloud services required. Remote work available.", "location": "Remote", "job_type": "Full-time", "company_logo": "https://ui-avatars.com/api/?name=Nebula+Systems&background=6366f1&color=fff", "tech_stack": "Python, React, AWS, Docker"},
    {"title": "Product Manager", "department": "Product", "description": "Join our product team to shape the future of our platform. You will work closely with engineering and design to deliver features that delight users. Strong analytical and communication skills needed. 3+ years of product management experience preferred.", "location": "New York", "job_type": "Full-time", "company_logo": "https://ui-avatars.com/api/?name=Product+Co&background=10b981&color=fff", "tech_stack": "Product Strategy, Analytics, Jira, Confluence"},
    {"title": "Full Stack Developer", "department": "Engineering", "description": "Looking for a Full Stack Developer to build end-to-end solutions. Must have experience with JavaScript, Node.js, PostgreSQL, and AWS. Opportunity to work on innovative projects with a collaborative team.", "location": "Remote", "job_type": "Full-time", "company_logo": "https://ui-avatars.com/api/?name=FullStack+Inc&background=f59e0b&color=fff", "tech_stack": "JavaScript, Node.js, PostgreSQL, AWS"},
    {"title": "Data Scientist", "department": "Data", "description": "We need a Data Scientist to help drive insights from our data. Proficiency in Python, SQL, machine learning frameworks, and data visualization required. Experience with large datasets and statistical analysis a plus.", "location": "Seattle", "job_type": "Contract", "company_logo": "https://ui-avatars.com/api/?name=Data+AI&background=ef4444&color=fff", "tech_stack": "Python, SQL, TensorFlow, Tableau"},
    {"title": "UX Designer", "department": "Design", "description": "Seeking a creative UX Designer to create intuitive user experiences. Experience with Figma, user research, and prototyping required. Portfolio demonstrating user-centered design approach essential.", "location": "Remote", "job_type": "Full-time", "company_logo": "https://ui-avatars.com/api/?name=Design+Studio&background=ec4899&color=fff", "tech_stack": "Figma, Sketch, User Research, Prototyping"},
    {"title": "DevOps Engineer", "department": "Engineering", "description": "Join our DevOps team to build and maintain CI/CD pipelines. Experience with Docker, Kubernetes, Terraform, and AWS required. Strong scripting skills in Python or Bash needed.", "location": "Remote", "job_type": "Full-time", "company_logo": "https://ui-avatars.com/api/?name=CloudOps&background=0ea5e9&color=fff", "tech_stack": "Docker, Kubernetes, Terraform, AWS, CI/CD"},
    {"title": "Marketing Manager", "department": "Marketing", "description": "Lead our marketing initiatives and grow our brand presence. Experience with digital marketing, content strategy, and analytics required. Strong leadership and creative skills preferred.", "location": "New York", "job_type": "Full-time", "company_logo": "https://ui-avatars.com/api/?name=MarketPro&background=8b5cf6&color=fff", "tech_stack": "Digital Marketing, SEO, Analytics, Content Strategy"},
    {"title": "Sales Representative", "department": "Sales", "description": "We are looking for a results-driven Sales Representative to expand our customer base. Excellent communication and negotiation skills required. Experience in SaaS sales a plus.", "location": "Seattle", "job_type": "Full-time", "company_logo": "https://ui-avatars.com/api/?name=SalesForce&background=14b8a6&color=fff", "tech_stack": "CRM, Negotiation, Communication, CRM Tools"},
    {"title": "Frontend Developer", "department": "Engineering", "description": "Seeking a Frontend Developer proficient in React, TypeScript, and CSS. You will build responsive and accessible user interfaces. Experience with modern frontend tooling and best practices required.", "location": "Remote", "job_type": "Part-time", "company_logo": "https://ui-avatars.com/api/?name=WebDev+Co&background=f97316&color=fff", "tech_stack": "React, TypeScript, CSS, Vite"},
    {"title": "Backend Engineer", "department": "Engineering", "description": "Join our backend team to design and implement APIs and services. Experience with Python/FastAPI, PostgreSQL, Redis, and microservices architecture required. Strong problem-solving skills essential.", "location": "Remote", "job_type": "Full-time", "company_logo": "https://ui-avatars.com/api/?name=BackendPro&background=06b6d4&color=fff", "tech_stack": "Python, FastAPI, PostgreSQL, Redis"},
]


async def seed_user_details() -> None:
    """Insert 5 default users if user_details is empty."""
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(UserDetail).limit(1))
        if result.scalar_one_or_none() is not None:
            return
        for u in SEED_USERS:
            session.add(UserDetail(**u))
        await session.commit()


async def seed_jobs() -> None:
    """Insert sample jobs if jobs table is empty."""
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(Job).limit(1))
        if result.scalar_one_or_none() is not None:
            return
        for j in SEED_JOBS:
            session.add(Job(**j))
        await session.commit()
