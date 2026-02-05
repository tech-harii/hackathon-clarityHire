import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import './Assessment.css'

type Question = {
  id: string
  category: string
  prompt: string
  options: string[]
  correctIndex: number
}

type Answer = {
  question_id: string
  answer_index: number
}

const Assessment: React.FC = () => {
  const { jobApplicationId } = useParams<{ jobApplicationId: string }>()
  const navigate = useNavigate()
  const [questions, setQuestions] = useState<Question[]>([])
  const [selected, setSelected] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [scores, setScores] = useState<{technical_score: number, psychometric_score: number, overall_score: number, passed: boolean} | null>(null)
  const [loading, setLoading] = useState(true)
  const [startTime] = useState(Date.now())

  useEffect(() => {
    loadQuestions()
  }, [jobApplicationId])

  const loadQuestions = async () => {
    try {
      const res = await fetch('/api/v1/assessments/questions')
      if (res.ok) {
        const data = await res.json()
        setQuestions(data.questions || [])
      }
    } catch (err) {
      console.error('Failed to load questions', err)
      const tech: Question[] = [
        { id:'q_t1', category:'Technical', prompt:'Explain the difference between an array and a linked list?', options:['Array','Linked List','Hash Table','Graph'], correctIndex:0 },
        { id:'q_t2', category:'Technical', prompt:'What is Big-O time complexity of binary search?', options:['O(1)','O(log n)','O(n)','O(n log n)'], correctIndex:1 },
        { id:'q_t3', category:'Technical', prompt:'Describe normalization in relational databases and why it is useful.', options:['No normalization','Partial normalization','Normalization to reduce redundancy','Denormalization'], correctIndex:2 },
        { id:'q_t4', category:'Technical', prompt:'How would you optimize a SQL query with large datasets?', options:['Add indexes','Increase cache','Avoid joins','All of the above'], correctIndex:3 },
        { id:'q_t5', category:'Technical', prompt:'Explain BFS vs DFS.', options:['BFS uses queue, DFS uses stack','BFS uses stack, DFS uses queue','Both same','None'], correctIndex:0 }
      ]
      const psych: Question[] = [
        { id:'q_p1', category:'Psychometric', prompt:'I enjoy solving problems under time pressure.', options:['Strongly Disagree','Disagree','Neutral','Agree'], correctIndex:3 },
        { id:'q_p2', category:'Psychometric', prompt:'I prefer teamwork over working alone.', options:['Strongly Disagree','Disagree','Neutral','Agree'], correctIndex:3 },
        { id:'q_p3', category:'Psychometric', prompt:'I adapt quickly to changing requirements.', options:['Strongly Disagree','Disagree','Neutral','Agree'], correctIndex:3 },
        { id:'q_p4', category:'Psychometric', prompt:'I prefer tasks with clear metrics and feedback.', options:['Strongly Disagree','Disagree','Neutral','Agree'], correctIndex:3 },
        { id:'q_p5', category:'Psychometric', prompt:'I am comfortable with ambiguity when solving problems.', options:['Strongly Disagree','Disagree','Neutral','Agree'], correctIndex:3 }
      ]
      setQuestions([...tech, ...psych])
    } finally {
      setLoading(false)
    }
  }

  const handleAnswer = (questionId: string, answerIndex: number) => {
    setSelected(prev => ({ ...prev, [questionId]: answerIndex }))
  }

  const handleSubmit = async () => {
    const unanswered = questions.filter(q => selected[q.id] === undefined)
    if (unanswered.length > 0) {
      alert(`Please answer all questions. ${unanswered.length} remaining.`)
      return
    }

    const timeSpent = Math.floor((Date.now() - startTime) / 1000)
    const registrationNumb = parseInt(localStorage.getItem('user_data') || '{}').registration_numb || 0

    const answers: Answer[] = questions.map(q => ({
      question_id: q.id,
      answer_index: selected[q.id] ?? 0
    }))

    try {
      const res = await fetch('/api/v1/assessments/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_application_id: parseInt(jobApplicationId || '0'),
          registration_numb: registrationNumb,
          time_spent: timeSpent,
          answers: answers
        })
      })

      if (res.ok) {
        const data = await res.json()
        setScores({
          technical_score: data.technical_score,
          psychometric_score: data.psychometric_score,
          overall_score: data.overall_score,
          passed: data.passed
        })
        setSubmitted(true)
      } else {
        const err = await res.json()
        alert(err.detail || 'Failed to submit assessment')
      }
    } catch (err) {
      console.error('Failed to submit assessment', err)
      alert('Failed to submit assessment')
    }
  }

  const goBackHome = () => {
    navigate('/candidate/home')
  }

  if (loading) {
    return (
      <div className="page assessment-page">
        <div className="loading">Loading assessment...</div>
      </div>
    )
  }

  if (!questions.length) {
    return (
      <div className="page assessment-page">
        <div className="error-message">Failed to load questions. Please try again.</div>
        <button className="btn btn-primary" onClick={goBackHome}>Back to Home</button>
      </div>
    )
  }

  if (submitted && scores) {
    return (
      <div className="page assessment-page">
        <div className="page-header">
          <h1>Assessment Completed</h1>
        </div>
        <div className="card panel score-card">
          <div className={`score-result ${scores.passed ? 'passed' : 'failed'}`}>
            {scores.passed ? 'Congratulations! You passed!' : 'Keep trying! You can retake the assessment.'}
          </div>
          <div className="scores-grid">
            <div className="score-item">
              <div className="score-label">Technical Score</div>
              <div className="score-value">{(scores.technical_score * 100).toFixed(0)}%</div>
            </div>
            <div className="score-item">
              <div className="score-label">Psychometric Score</div>
              <div className="score-value">{(scores.psychometric_score * 100).toFixed(0)}%</div>
            </div>
            <div className="score-item">
              <div className="score-label">Overall Score</div>
              <div className="score-value">{(scores.overall_score).toFixed(0)}%</div>
            </div>
          </div>
          <div className="score-actions">
            <button className="btn btn-primary" onClick={goBackHome}>Back to Candidate Home</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page assessment-page">
      <div className="page-header">
        <h1>Assessment</h1>
        <button className="btn btn-secondary" onClick={goBackHome}>Cancel</button>
      </div>
      <div className="card panel">
        <div className="assessment-info">
          <span className="question-count">{questions.length} Questions</span>
          <span className="instruction">Select the correct answer for each question</span>
        </div>
        
        <div className="questions-list">
          {questions.map((q, index) => (
            <div key={q.id} className="question-card">
              <div className="question-header">
                <span className="question-number">Q{index + 1}</span>
                <span className={`category-badge ${q.category.toLowerCase()}`}>{q.category}</span>
              </div>
              <div className="question-prompt">{q.prompt}</div>
              <div className="options-list">
                {q.options.map((opt, optIndex) => (
                  <label 
                    key={optIndex} 
                    className={`option-item ${selected[q.id] === optIndex ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      value={optIndex}
                      checked={selected[q.id] === optIndex}
                      onChange={() => handleAnswer(q.id, optIndex)}
                    />
                    <span className="option-text">{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="submit-section">
          <button 
            className="btn btn-primary btn-large" 
            onClick={handleSubmit}
            disabled={Object.keys(selected).length < questions.length}
          >
            Submit Assessment
          </button>
        </div>
      </div>
    </div>
  )
}

export default Assessment
