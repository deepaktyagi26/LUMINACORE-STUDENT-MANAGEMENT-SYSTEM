import React, { useState, useEffect, useRef } from 'react';
import { Trophy, Plus, Users, Play, HelpCircle, Save, Trash2, ArrowLeft, BarChart2, Check, Zap, Crown } from 'lucide-react';
import { teacherAPI } from '../../api/api';
import quizBattleBg from '../../assets/quiz_battle_bg.png';

const emptyQuiz = { title: '', subject: '', questions: [] };
const getEmptyQuestion = () => ({ text: '', options: ['', '', '', ''], correct: 0, points: 1000 });

/* ─────────────────────────────────────────
   DESIGN SYSTEM — Neon Arcade (Teacher)
───────────────────────────────────────── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Boogaloo&family=Nunito:wght@400;600;700;800;900&display=swap');

  .tq-root * { box-sizing: border-box; }
  .tq-root {
    font-family: 'Nunito', sans-serif;
    --neon-yellow: #FFE135;
    --neon-pink:   #FF3CAC;
    --neon-cyan:   #00F5FF;
    --neon-green:  #39FF14;
    --neon-purple: #BF5FFF;
    --dark-bg:     #0A0A1A;
    --card-bg:     rgba(255,255,255,0.04);
    --card-border: rgba(255,255,255,0.09);
    --text-main:   #F0F0FF;
    --text-dim:    rgba(240,240,255,0.5);
    --text-muted:  rgba(240,240,255,0.3);
  }

  /* ── Page header ── */
  .tq-page-title {
    font-family: 'Boogaloo', cursive;
    font-size: 32px; margin: 0 0 4px;
    background: linear-gradient(135deg, var(--neon-cyan), var(--neon-purple));
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
  .tq-page-sub { font-size: 14px; color: var(--text-dim); margin: 0 0 28px; }

  /* ── Glass card ── */
  .tq-card {
    background: rgba(20,20,40,0.85);
   border: 1px solid rgba(255,255,255,0.15); 
    border-radius: 20px; padding: 28px;
    backdrop-filter: blur(16px);
  }

  /* ── Toolbar ── */
  .tq-toolbar {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 24px; padding-bottom: 16px;
    border-bottom: 1px solid rgba(255,255,255,0.07);
  }
  .tq-toolbar-title {
    font-family: 'Boogaloo', cursive; font-size: 22px;
    background: linear-gradient(90deg, var(--text-main), rgba(240,240,255,0.7));
    -webkit-background-clip: text; -webkit-text-fill-color: #F0F0FF;
    color:#F0F0FF;
  }
  .tq-create-btn {
    display: flex; align-items: center; gap: 8px;
    font-family: 'Boogaloo', cursive; font-size: 18px;
    background: linear-gradient(135deg, var(--neon-purple), var(--neon-pink));
    color: #fff; border: none; border-radius: 12px;
    padding: 10px 22px; cursor: pointer;
    box-shadow: 0 4px 18px rgba(191,95,255,0.4);
    transition: all 0.2s;
  }
  .tq-create-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(191,95,255,0.55); }

  /* ── Table ── */
  .tq-table-wrap { overflow-x: auto; border-radius: 14px; border: 1px solid rgba(255,255,255,0.06); }
  .tq-table { width: 100%; border-collapse: collapse; }
  .tq-table thead tr { background: rgba(255,255,255,0.04); }
  .tq-table th {
    padding: 13px 16px; text-align: left;
    font-size: 11px; font-weight: 800; letter-spacing: 1px;
    text-transform: uppercase; color: var(--text-dim);
    border-bottom: 1px solid rgba(255,255,255,0.06);
      color: rgba(240,240,255,0.7);
  }
  .tq-table td {
    padding: 14px 16px; font-size: 14px; color: var(--text-main);
    border-bottom: 1px solid rgba(255,255,255,0.04);
    vertical-align: middle;
     color: #F0F0FF;  
  }
  .tq-table tbody tr { transition: background 0.15s; }
  .tq-table tbody tr:hover { background: rgba(255,255,255,0.02); }
  .tq-table tbody tr:last-child td { border-bottom: none; }
  .tq-pin-badge {
    font-family: 'Boogaloo', cursive; font-size: 18px; letter-spacing: 3px;
    color: var(--neon-cyan); background: rgba(0,245,255,0.08);
    border: 1px solid rgba(0,245,255,0.2);
    padding: 4px 12px; border-radius: 8px; display: inline-block;
  }
  .tq-q-count {
    font-size: 13px; font-weight: 700; color: var(--text-dim);
    background: rgba(255,255,255,0.05); padding: 4px 10px; border-radius: 20px;
  }
  .tq-launch-btn {
    display: inline-flex; align-items: center; gap: 6px;
    font-family: 'Nunito', sans-serif; font-size: 13px; font-weight: 800;
    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
    color: #fff; border: none; border-radius: 10px;
    padding: 8px 16px; cursor: pointer;
    box-shadow: 0 3px 12px rgba(99,102,241,0.35);
    transition: all 0.2s;
  }
  .tq-launch-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 18px rgba(99,102,241,0.5); }
  .tq-empty { text-align: center; padding: 52px 20px; color: var(--text-muted); font-size: 14px; }

  /* ── Creator view ── */
  .tq-creator-grid {
    display: grid; grid-template-columns: 1.2fr 1fr; gap: 20px; align-items: start;
  }
  @media (max-width: 768px) { .tq-creator-grid { grid-template-columns: 1fr; } }

  .tq-section-label {
    font-size: 11px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase;
    color: var(--neon-purple); margin-bottom: 16px; padding-bottom: 10px;
    border-bottom: 1px solid rgba(255,255,255,0.07);
    display: flex; align-items: center; gap: 8px;
  }
  .tq-back-btn {
    display: flex; align-items: center; justify-content: center;
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px; padding: 8px; cursor: pointer; color: var(--text-main);
    transition: all 0.2s;
  }
  .tq-back-btn:hover { background: rgba(255,255,255,0.1); }

  .tq-label { font-size: 12px; font-weight: 700; color: var(--text-dim); margin-bottom: 6px; display: block; }
  .tq-input {
    width: 100%; background: rgba(0,0,0,0.35);
    border: 1.5px solid rgba(255,255,255,0.1);
    border-radius: 10px; padding: 11px 14px;
    font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 600;
    color: var(--text-main); outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .tq-input::placeholder { color: rgba(240,240,255,0.25); }
  .tq-input:focus {
    border-color: var(--neon-purple);
    box-shadow: 0 0 16px rgba(191,95,255,0.2);
  }
  .tq-input.tq-select { cursor: pointer; }
  .tq-form-group { margin-bottom: 16px; }
  .tq-options-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px; }

  .tq-q-builder {
    background: rgba(191,95,255,0.05);
    border: 1px solid rgba(191,95,255,0.18);
    border-radius: 14px; padding: 20px; margin-top: 18px;
  }
  .tq-add-q-btn {
    width: 100%; padding: 12px;
    font-family: 'Boogaloo', cursive; font-size: 17px;
    background: rgba(191,95,255,0.12); color: var(--neon-purple);
    border: 1.5px dashed rgba(191,95,255,0.4); border-radius: 10px;
    cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .tq-add-q-btn:hover { background: rgba(191,95,255,0.2); border-style: solid; }
  .tq-save-btn {
    display: flex; align-items: center; gap: 8px;
    font-family: 'Boogaloo', cursive; font-size: 18px;
    background: linear-gradient(135deg, var(--neon-purple), var(--neon-pink));
    color: #fff; border: none; border-radius: 12px;
    padding: 12px 28px; cursor: pointer; margin-top: 20px; margin-left: auto;
    box-shadow: 0 4px 16px rgba(191,95,255,0.4);
    transition: all 0.2s;
  }
  .tq-save-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 22px rgba(191,95,255,0.55); }

  /* Question preview list */
  .tq-q-list { display: flex; flex-direction: column; gap: 10px; max-height: 520px; overflow-y: auto; }
  .tq-q-list::-webkit-scrollbar { width: 4px; }
  .tq-q-list::-webkit-scrollbar-thumb { background: rgba(191,95,255,0.3); border-radius: 4px; }
  .tq-q-item {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 12px; padding: 14px 16px;
    position: relative; animation: tqPopIn 0.3s ease both;
  }
  .tq-q-num { font-size: 10px; font-weight: 800; color: var(--neon-purple); text-transform: uppercase; letter-spacing: 0.5px; }
  .tq-q-text { font-size: 13px; font-weight: 700; color: var(--text-main); margin: 4px 0 8px; padding-right: 24px; line-height: 1.4; }
  .tq-q-answer { font-size: 11px; color: var(--neon-green); font-weight: 700; background: rgba(57,255,20,0.08); border: 1px solid rgba(57,255,20,0.2); padding: 3px 9px; border-radius: 8px; display: inline-block; }
  .tq-q-del {
    position: absolute; top: 12px; right: 12px;
    background: rgba(255,60,100,0.08); border: 1px solid rgba(255,60,100,0.2);
    color: #FF6B8A; border-radius: 8px; padding: 5px;
    cursor: pointer; transition: all 0.2s;
  }
  .tq-q-del:hover { background: rgba(255,60,100,0.2); }

  .tq-error {
    background: rgba(255,60,100,0.1); border: 1px solid rgba(255,60,100,0.3);
    color: #FF6B8A; font-size: 13px; font-weight: 600;
    padding: 10px 14px; border-radius: 10px; margin-bottom: 14px;
  }

  /* ── Host Stage ── */
  .tq-host-stage {
    max-width: 720px; margin: 0 auto;
    background: var(--dark-bg);
    border-radius: 26px;
    min-height: 500px; position: relative; overflow: hidden;
    box-shadow: 0 0 0 1px rgba(255,255,255,0.06), 0 40px 70px rgba(0,0,0,0.7);
  }
  .tq-host-stage::before {
    content: ''; position: absolute; inset: 0;
    background: radial-gradient(ellipse 70% 50% at 50% 0%, rgba(191,95,255,0.15) 0%, transparent 65%),
                radial-gradient(ellipse 40% 40% at 90% 90%, rgba(0,245,255,0.08) 0%, transparent 60%);
    pointer-events: none; z-index: 0;
  }
  .tq-host-inner { position: relative; z-index: 1; padding: 40px; }

  /* Lobby */
  .tq-lobby-pin {
    font-family: 'Boogaloo', cursive; font-size: 64px; line-height: 1;
    color: var(--neon-cyan); text-shadow: 0 0 30px rgba(0,245,255,0.5);
    letter-spacing: 8px; margin: 10px 0 6px; display: block;
  }
  .tq-lobby-hint { font-size: 12px; color: var(--text-dim); margin-bottom: 28px; }
  .tq-players-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 32px; }
  .tq-player-tile {
    background: rgba(57,255,20,0.05);
    border: 1px solid rgba(57,255,20,0.2);
    border-radius: 12px; padding: 14px 10px;
    text-align: center; animation: tqPopIn 0.35s cubic-bezier(0.34,1.56,0.64,1) both;
  }
  .tq-player-tile-name { font-size: 13px; font-weight: 800; color: var(--neon-green); }
  .tq-waiting { font-size: 12px; color: var(--text-muted); margin-bottom: 32px; display: flex; align-items: center; justify-content: center; gap: 8px; }

  .tq-host-btns { display: flex; gap: 12px; justify-content: center; }
  .tq-btn-secondary {
    font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 800;
    background: rgba(255,255,255,0.06); color: var(--text-main);
    border: 1px solid rgba(255,255,255,0.12); border-radius: 12px;
    padding: 12px 24px; cursor: pointer; transition: all 0.2s;
  }
  .tq-btn-secondary:hover { background: rgba(255,255,255,0.1); }
  .tq-btn-primary {
    font-family: 'Boogaloo', cursive; font-size: 18px;
    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
    color: #fff; border: none; border-radius: 12px;
    padding: 12px 28px; cursor: pointer;
    box-shadow: 0 4px 16px rgba(99,102,241,0.4);
    transition: all 0.2s; display: flex; align-items: center; gap: 8px;
  }
  .tq-btn-primary:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 22px rgba(99,102,241,0.55); }
  .tq-btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }

  /* Active question */
  .tq-q-badge {
    font-size: 11px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase;
    background: rgba(99,102,241,0.15); color: #818cf8;
    border: 1px solid rgba(99,102,241,0.3);
    padding: 5px 14px; border-radius: 20px; display: inline-block; margin-bottom: 18px;
  }
  .tq-host-q-text {
    font-family: 'Boogaloo', cursive; font-size: 24px; color: var(--text-main);
    line-height: 1.4; margin-bottom: 32px;
  }
  .tq-response-count { font-size: 13px; color: var(--text-dim); font-weight: 600; margin-top: 10px; }

  .tq-big-spinner {
    width: 52px; height: 52px; border-radius: 50%;
    border: 3px solid rgba(255,255,255,0.08);
    border-top-color: var(--neon-cyan);
    animation: tqSpin 0.8s linear infinite;
    margin: 0 auto 12px;
  }

  /* Result chart */
  .tq-chart-card {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 16px; padding: 24px; margin-bottom: 28px;
  }
  .tq-chart-label {
    font-size: 11px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase;
    color: var(--text-muted); margin-bottom: 20px;
    display: flex; align-items: center; gap: 8px;
  }
  .tq-bar-row { margin-bottom: 14px; }
  .tq-bar-meta { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; }
  .tq-bar-opt { font-weight: 700; color: var(--text-dim); display: flex; align-items: center; gap: 6px; }
  .tq-bar-opt.correct { color: var(--neon-green); }
  .tq-bar-count { font-size: 12px; color: var(--text-muted); }
  .tq-bar-track { height: 10px; background: rgba(255,255,255,0.06); border-radius: 6px; overflow: hidden; }
  .tq-bar-fill { height: 100%; border-radius: 6px; transition: width 0.8s cubic-bezier(0.34,1.56,0.64,1); }
  .tq-bar-fill.correct { background: linear-gradient(90deg, var(--neon-green), #00e5a0); box-shadow: 0 0 10px rgba(57,255,20,0.4); }
  .tq-bar-fill.wrong   { background: rgba(255,255,255,0.15); }

  .tq-result-actions { display: flex; gap: 12px; justify-content: flex-end; }

  /* Podium */
  .tq-podium-emoji { font-size: 56px; display: block; animation: tqBounce 2s ease-in-out infinite; margin-bottom: 12px; }
  .tq-podium-title {
    font-family: 'Boogaloo', cursive; font-size: 32px; margin: 0 0 8px;
    background: linear-gradient(135deg, var(--neon-yellow), var(--neon-pink));
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
  .tq-winner-card {
    display: inline-flex; flex-direction: column; align-items: center; gap: 8px;
    background: rgba(255,225,53,0.08); border: 1px solid rgba(255,225,53,0.3);
    padding: 20px 40px; border-radius: 18px; margin: 24px 0 32px;
    box-shadow: 0 0 30px rgba(255,225,53,0.1);
  }
  .tq-winner-label { font-size: 11px; color: var(--text-muted); text-transform: uppercase; font-weight: 800; letter-spacing: 1px; }
  .tq-winner-name { font-family: 'Boogaloo', cursive; font-size: 26px; color: var(--neon-yellow); text-shadow: 0 0 14px rgba(255,225,53,0.5); }
  .tq-winner-score { font-size: 13px; color: var(--text-dim); font-weight: 600; }

  /* Spinner */
  .tq-spinner {
    width: 16px; height: 16px; border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.1);
    border-top-color: var(--neon-cyan);
    animation: tqSpin 0.8s linear infinite; flex-shrink: 0;
  }

  /* Keyframes */
  @keyframes tqSpin { to { transform: rotate(360deg); } }
  @keyframes tqPopIn {
    from { opacity: 0; transform: scale(0.6) translateY(8px); }
    to   { opacity: 1; transform: scale(1) translateY(0); }
  }
  @keyframes tqBounce {
    0%,100% { transform: translateY(0); }
    40%     { transform: translateY(-14px); }
    60%     { transform: translateY(-7px); }
  }
`;

const TeacherQuizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');
  const [quizForm, setQuizForm] = useState(emptyQuiz);
  const [questionForm, setQuestionForm] = useState(getEmptyQuestion());
  const [creatorError, setCreatorError] = useState('');
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [hostStep, setHostStep] = useState('lobby');
  const [joinedPlayers, setJoinedPlayers] = useState([]);
  const [activeQIndex, setActiveQIndex] = useState(0);
  const [responsesCount, setResponsesCount] = useState(0);
  const [simulatedAnswers, setSimulatedAnswers] = useState([]);

  const lobbyInterval = useRef(null);

  const fetchQuizzes = () => {
    setLoading(true);
    teacherAPI.getQuizzes()
      .then(res => setQuizzes(res.data))
      .catch(() => setQuizzes([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchQuizzes();
    return () => { if (lobbyInterval.current) clearInterval(lobbyInterval.current); };
  }, []);

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!questionForm.text || questionForm.options.some(opt => !opt)) {
      setCreatorError("Please fill in the question text and all four options.");
      return;
    }
    setCreatorError('');
    setQuizForm(prev => ({ ...prev, questions: [...prev.questions, { ...questionForm, options: [...questionForm.options] }] }));
    setQuestionForm(getEmptyQuestion());
  };

  const handleRemoveQuestion = (idx) => {
    setQuizForm(prev => ({ ...prev, questions: prev.questions.filter((_, i) => i !== idx) }));
  };

  const handleSaveQuiz = async () => {
    if (!quizForm.title || !quizForm.subject) { setCreatorError("Please fill in the quiz title and subject."); return; }
    if (quizForm.questions.length === 0) { setCreatorError("Please add at least one question."); return; }
    try {
      await teacherAPI.createQuiz(quizForm);
      setQuizForm(emptyQuiz); setQuestionForm(getEmptyQuestion());
      setView('list'); fetchQuizzes();
    } catch { alert("Error saving quiz"); }
  };

  const handleLaunchLobby = (quiz) => {
    if (lobbyInterval.current) clearInterval(lobbyInterval.current);
    setActiveQuiz(quiz); setView('host'); setHostStep('lobby'); setJoinedPlayers([]);
    const bots = ["Rohan Verma", "Sneha Patel", "Diya Kapoor", "Karan Mehta"];
    let i = 0;
    lobbyInterval.current = setInterval(() => {
      if (i < bots.length) { const b = bots[i++]; setJoinedPlayers(p => [...p, b]); }
      else clearInterval(lobbyInterval.current);
    }, 1500);
  };

  const handleStartGame = () => { setHostStep('question'); setActiveQIndex(0); loadHostQuestion(0); };

  const loadHostQuestion = (idx) => {
    setResponsesCount(0); setSimulatedAnswers([]);
    let count = 0;
    const iv = setInterval(() => {
      count++;
      setResponsesCount(count);
      if (count >= 4) {
        clearInterval(iv);
        const correct = activeQuiz.questions[idx].correct;
        const list = Array.from({ length: 4 }, () => Math.random() < 0.7 ? correct : (correct + 1) % 4);
        setSimulatedAnswers(list);
        setHostStep('result');
      }
    }, 1000);
  };

  const handleNextHostQuestion = () => {
    const n = activeQIndex + 1;
    if (n < activeQuiz.questions.length) { setActiveQIndex(n); setHostStep('question'); loadHostQuestion(n); }
    else setHostStep('podium');
  };

  const handleEndSession = () => { setView('list'); setActiveQuiz(null); };

  const getDistribution = () => {
    const counts = [0, 0, 0, 0];
    simulatedAnswers.forEach(a => counts[a]++);
    return counts;
  };

  const OPTION_COLORS = [
    { cls: 'color-red',   bg: 'rgba(255,60,100,0.12)', border: 'rgba(255,60,100,0.3)' },
    { cls: 'color-blue',  bg: 'rgba(56,132,255,0.12)', border: 'rgba(56,132,255,0.3)' },
    { cls: 'color-amber', bg: 'rgba(255,185,0,0.12)',  border: 'rgba(255,185,0,0.3)' },
    { cls: 'color-green', bg: 'rgba(57,255,20,0.09)',  border: 'rgba(57,255,20,0.25)' },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="tq-root">
        <div className="page-header">
          <h1>Teacher Quiz Creator</h1>
          <p>Design multiplayer quizzes and host live games for your classroom</p>
        </div>

        {/* ─── LIST ─── */}
        {view === 'list' && (
          <div className="tq-card">
            <div className="tq-toolbar">
              <h2 className="tq-toolbar-title">Your Quiz Library</h2>
              <button className="tq-create-btn" onClick={() => { setQuizForm(emptyQuiz); setCreatorError(''); setView('create'); }}>
                <Plus size={18}/> Create New Quiz
              </button>
            </div>

            {loading ? (
              <div style={{display:'flex',justifyContent:'center',padding:'52px'}}>
                <div className="tq-big-spinner"/>
              </div>
            ) : (
              <div className="tq-table-wrap">
                <table className="tq-table">
                  <thead>
                    <tr>
                      <th>#</th><th>Quiz Title</th><th>Subject</th><th>PIN</th><th>Questions</th><th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quizzes.map((q, i) => (
                      <tr key={i}>
                        <td style={{color:'var(--text-muted)',fontWeight:700}}>{i+1}</td>
                        <td><span style={{fontWeight:800,color:'var(--text-main)'}}>{q.title}</span></td>
                        <td style={{color:'var(--text-dim)'}}>{q.subject}</td>
                        <td><span className="tq-pin-badge">{q.pin}</span></td>
                        <td><span className="tq-q-count">{q.questions?.length||0} MCQs</span></td>
                        <td>
                          <button className="tq-launch-btn" onClick={() => handleLaunchLobby(q)}>
                            <Play size={12} fill="white"/> Launch Lobby
                          </button>
                        </td>
                      </tr>
                    ))}
                    {quizzes.length === 0 && (
                      <tr><td colSpan={6}><div className="tq-empty">No quizzes yet. Click <strong>"Create New Quiz"</strong> to get started.</div></td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ─── CREATE ─── */}
        {view === 'create' && (
          <div className="tq-creator-grid">
            {/* Left: form */}
            <div className="tq-card">
              <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'22px'}}>
                <button className="tq-back-btn" onClick={() => setView('list')}><ArrowLeft size={15}/></button>
                <h2 style={{fontFamily:'Boogaloo',fontSize:'22px',color:'var(--text-main)',margin:0}}>Create New Quiz</h2>
              </div>

              {creatorError && <div className="tq-error">{creatorError}</div>}

              <div className="tq-section-label"><Zap size={14}/> Quiz Details</div>
              <div className="tq-form-group">
                <label className="tq-label">Quiz Title</label>
                <input className="tq-input" placeholder="e.g. Science Revision Battle" value={quizForm.title} onChange={e => setQuizForm({...quizForm,title:e.target.value})}/>
              </div>
              <div className="tq-form-group">
                <label className="tq-label">Subject Area</label>
                <input className="tq-input" placeholder="e.g. Physics / Chemistry" value={quizForm.subject} onChange={e => setQuizForm({...quizForm,subject:e.target.value})}/>
              </div>

              <div className="tq-q-builder">
                <div className="tq-section-label"><HelpCircle size={14}/> Add MCQ Question</div>
                <div className="tq-form-group">
                  <label className="tq-label">Question Text</label>
                  <input className="tq-input" placeholder="Type your question here..." value={questionForm.text} onChange={e => setQuestionForm({...questionForm,text:e.target.value})}/>
                </div>
                <div className="tq-options-grid">
                  {questionForm.options.map((opt, oi) => (
                    <div key={oi}>
                      <label className="tq-label" style={{color:['#ff6b8a','#60a5fa','#fbbf24','#4ade80'][oi]}}>
                        Option {oi+1}
                      </label>
                      <input
                        className="tq-input"
                        style={{borderColor:['rgba(255,60,100,0.25)','rgba(56,132,255,0.25)','rgba(255,185,0,0.25)','rgba(57,255,20,0.2)'][oi]}}
                        placeholder={`Choice ${oi+1}`}
                        value={opt}
                        onChange={e => {
                          const o = [...questionForm.options]; o[oi]=e.target.value;
                          setQuestionForm({...questionForm,options:o});
                        }}
                      />
                    </div>
                  ))}
                </div>
                <div className="tq-form-group">
                  <label className="tq-label">Correct Answer</label>
                  <select className="tq-input tq-select" value={questionForm.correct} onChange={e => setQuestionForm({...questionForm,correct:parseInt(e.target.value)})}>
                    <option value="0">Option 1</option>
                    <option value="1">Option 2</option>
                    <option value="2">Option 3</option>
                    <option value="3">Option 4</option>
                  </select>
                </div>
                <button className="tq-add-q-btn" onClick={handleAddQuestion}>
                  <Plus size={16}/> Add Question
                </button>
              </div>

              <div style={{display:'flex',justifyContent:'flex-end'}}>
                <button className="tq-save-btn" onClick={handleSaveQuiz}>
                  <Save size={16}/> Save to Library
                </button>
              </div>
            </div>

            {/* Right: preview */}
            <div className="tq-card">
              <div className="tq-section-label" style={{marginBottom:'16px'}}>
                <Check size={14}/> Added Questions ({quizForm.questions.length})
              </div>
              <div className="tq-q-list">
                {quizForm.questions.map((q, idx) => (
                  <div key={idx} className="tq-q-item" style={{animationDelay:`${idx*0.05}s`}}>
                    <button className="tq-q-del" onClick={() => handleRemoveQuestion(idx)}><Trash2 size={12}/></button>
                    <p className="tq-q-num">Q{idx+1}</p>
                    <p className="tq-q-text">{q.text}</p>
                    <span className="tq-q-answer">✓ {q.options[q.correct]}</span>
                  </div>
                ))}
                {quizForm.questions.length === 0 && (
                  <div style={{display:'flex',alignItems:'center',justifyContent:'center',padding:'52px 0',color:'var(--text-muted)',fontSize:'14px',flexDirection:'column',gap:'8px'}}>
                    <HelpCircle size={28} style={{opacity:0.3}}/>
                    Questions you add will appear here
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ─── HOST ─── */}
        {view === 'host' && activeQuiz && (
          <div className="tq-host-stage">
            <div className="tq-host-inner">

              {/* LOBBY */}
              {hostStep === 'lobby' && (
                <div style={{textAlign:'center'}}>
                  <p style={{fontSize:'11px',color:'var(--text-muted)',textTransform:'uppercase',fontWeight:800,letterSpacing:'1px',margin:'0 0 4px'}}>Live Game PIN</p>
                  <span className="tq-lobby-pin">{activeQuiz.pin}</span>
                  <p className="tq-lobby-hint">Share this PIN with your students to join</p>

                  <div style={{display:'inline-flex',alignItems:'center',gap:'8px',background:'rgba(0,245,255,0.07)',border:'1px solid rgba(0,245,255,0.2)',padding:'8px 18px',borderRadius:'30px',marginBottom:'24px',fontSize:'13px',fontWeight:800,color:'var(--neon-cyan)'}}>
                    <Users size={15}/> {joinedPlayers.length} / 4 Students Joined
                  </div>

                  {joinedPlayers.length < 4 && (
                    <div className="tq-waiting"><div className="tq-spinner"/>Simulating student connections…</div>
                  )}

                  <div className="tq-players-grid">
                    {joinedPlayers.map((p, i) => (
                      <div key={i} className="tq-player-tile" style={{animationDelay:`${i*0.1}s`}}>
                        <div style={{fontSize:'26px',marginBottom:'6px'}}>👤</div>
                        <p className="tq-player-tile-name">{p.split(' ')[0]}</p>
                      </div>
                    ))}
                  </div>

                  <div className="tq-host-btns">
                    <button className="tq-btn-secondary" onClick={handleEndSession}>Cancel</button>
                    <button className="tq-btn-primary" onClick={handleStartGame} disabled={joinedPlayers.length===0}>
                      <Play size={16} fill="white"/> Start Battle
                    </button>
                  </div>
                </div>
              )}

              {/* ACTIVE QUESTION */}
              {hostStep === 'question' && (
                <div style={{textAlign:'center'}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'24px'}}>
                    <span className="tq-q-badge">Question {activeQIndex+1} of {activeQuiz.questions.length}</span>
                    <span style={{fontSize:'13px',color:'var(--text-dim)',fontWeight:600}}>{activeQuiz.title}</span>
                  </div>
                  <p className="tq-host-q-text">{activeQuiz.questions[activeQIndex].text}</p>

                  {/* option preview tiles */}
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'10px',marginBottom:'28px'}}>
                    {activeQuiz.questions[activeQIndex].options.map((opt, i) => (
                      <div key={i} style={{background:OPTION_COLORS[i].bg,border:`1.5px solid ${OPTION_COLORS[i].border}`,borderRadius:'12px',padding:'14px',fontSize:'13px',fontWeight:700,color:'var(--text-main)',textAlign:'left'}}>
                        {opt}
                      </div>
                    ))}
                  </div>

                  <div className="tq-big-spinner"/>
                  <p className="tq-response-count">{responsesCount} / 4 students answered</p>
                </div>
              )}

              {/* RESULT */}
              {hostStep === 'result' && (
                <div>
                  <div style={{marginBottom:'20px'}}>
                    <span className="tq-q-badge" style={{background:'rgba(57,255,20,0.1)',color:'var(--neon-green)',borderColor:'rgba(57,255,20,0.25)'}}>All Answers In</span>
                    <p style={{fontFamily:'Boogaloo',fontSize:'20px',color:'var(--text-main)',margin:'12px 0 0',lineHeight:1.4}}>
                      {activeQuiz.questions[activeQIndex].text}
                    </p>
                  </div>

                  <div className="tq-chart-card">
                    <p className="tq-chart-label"><BarChart2 size={14}/>Student Response Distribution</p>
                    {activeQuiz.questions[activeQIndex].options.map((opt, i) => {
                      const count = getDistribution()[i];
                      const pct = (count / 4) * 100;
                      const isCorrect = i === activeQuiz.questions[activeQIndex].correct;
                      return (
                        <div key={i} className="tq-bar-row">
                          <div className="tq-bar-meta">
                            <span className={`tq-bar-opt${isCorrect?' correct':''}`}>
                              {isCorrect && <Check size={13}/>} {opt}
                            </span>
                            <span className="tq-bar-count">{count} ({pct}%)</span>
                          </div>
                          <div className="tq-bar-track">
                            <div className={`tq-bar-fill ${isCorrect?'correct':'wrong'}`} style={{width:`${pct}%`}}/>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="tq-result-actions">
                    <button className="tq-btn-secondary" onClick={handleEndSession}>End Game</button>
                    <button className="tq-btn-primary" onClick={handleNextHostQuestion}>
                      {activeQIndex+1 < activeQuiz.questions.length ? 'Next Question' : 'Final Podium'} <Trophy size={16}/>
                    </button>
                  </div>
                </div>
              )}

              {/* PODIUM */}
              {hostStep === 'podium' && (
                <div style={{textAlign:'center'}}>
                  <span className="tq-podium-emoji">🏆</span>
                  <h2 className="tq-podium-title">Quiz Completed!</h2>
                  <p style={{color:'var(--text-dim)',fontSize:'14px',margin:'0 0 4px'}}>The live session has ended successfully</p>

                  <div className="tq-winner-card">
                    <span className="tq-winner-label">Session Winner</span>
                    <span className="tq-winner-name">👑 Rohan Verma</span>
                    <span className="tq-winner-score">2,850 points</span>
                  </div>

                  <button className="tq-btn-primary" style={{margin:'0 auto'}} onClick={handleEndSession}>
                    Close Session
                  </button>
                </div>
              )}

            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default TeacherQuizzes;
