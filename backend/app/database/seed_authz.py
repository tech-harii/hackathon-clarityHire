import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), '../../clarity_hire.db')

def seed_authz():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute(
        '''CREATE TABLE IF NOT EXISTS authz (
            user_id TEXT PRIMARY KEY,
            password TEXT,
            first_name TEXT,
            last_name TEXT,
            role TEXT
        )'''
    )
    users = [
        ('cand1', 'cand123', 'Alice', 'Chen', 'Candidate'),
        ('rec1', 'rec123', 'Rob', 'Reed', 'Recruiter'),
        ('admin1', 'admin123', 'Admin', 'User', 'Admin'),
    ]
    cur.executemany("INSERT OR IGNORE INTO authz (user_id, password, first_name, last_name, role) VALUES (?,?,?,?,?)", users)
    conn.commit()
    conn.close()
