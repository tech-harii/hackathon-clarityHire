from datetime import datetime
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), '../../clarity_hire.db')

def generate_questions():
    tech = [
        {"id":"q_t1","category":"Technical","prompt":"Explain the difference between an array and a linked list."},
        {"id":"q_t2","category":"Technical","prompt":"What is Big-O time complexity of binary search?"},
        {"id":"q_t3","category":"Technical","prompt":"Describe normalization in relational databases and why it's useful."},
        {"id":"q_t4","category":"Technical","prompt":"How would you optimize a slow SQL query?"},
        {"id":"q_t5","category":"Technical","prompt":"Explain BFS vs DFS."},
    ]
    psych = [
        {"id":"q_p1","category":"Psychometric","prompt":"I enjoy solving problems under time pressure."},
        {"id":"q_p2","category":"Psychometric","prompt":"I prefer teamwork over working alone."},
        {"id":"q_p3","category":"Psychometric","prompt":"I adapt quickly to changing requirements."},
        {"id":"q_p4","category":"Psychometric","prompt":"I prefer tasks with clear metrics and feedback."},
        {"id":"q_p5","category":"Psychometric","prompt":"I am comfortable with ambiguity when solving problems."},
    ]
    return tech + psych

def score_answers(questions, answers):
    tech_keywords = ["efficient","fast","scale","design","optimize","structure","algorithm"]
    tech_score = 0
    tech_ids = [q['id'] for q in questions if q['category']=='Technical']
    for qid in tech_ids:
        v = (answers.get(qid,'') or '').lower()
        if any(k in v for k in tech_keywords):
            tech_score += 1
        elif v:
            tech_score += 0.5
    tech_final = tech_score / len(tech_ids) if tech_ids else 0
    psych_ids = [q['id'] for q in questions if q['category']=='Psychometric']
    psych_score = 0
    for qid in psych_ids:
        val = int(answers.get(qid, '0')) if answers.get(qid, '0').isdigit() else 0
        psych_score += val
    psych_final = psych_score / len(psych_ids) if psych_ids else 0
    overall = max(0.0, min(100.0, (tech_final * 0.5 + psych_final * 0.5) * 100))
    return tech_final, psych_final, overall
