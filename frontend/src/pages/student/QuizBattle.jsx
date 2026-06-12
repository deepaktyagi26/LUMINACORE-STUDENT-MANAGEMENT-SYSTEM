import React, { useState, useEffect, useRef } from 'react';
import { Trophy, Users, Timer, ArrowRight, Play, CheckCircle, XCircle, Zap, Star, Crown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import quizBattleBg from '../../assets/quiz_battle_bg.png';

/* ─────────────────────────────────────────
   DESIGN SYSTEM — Neon Arcade / Game-show
───────────────────────────────────────── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Boogaloo&family=Nunito:wght@400;600;700;800;900&display=swap');

  .qb-root * { box-sizing: border-box; }

  .qb-root {
    font-family: 'Nunito', sans-serif;
    --neon-yellow: #FFE135;
    --neon-pink:   #FF3CAC;
    --neon-cyan:   #00F5FF;
    --neon-green:  #39FF14;
    --neon-purple: #BF5FFF;
    --dark-bg:     #0A0A1A;
    --card-bg:     rgba(255,255,255,0.04);
    --card-border: rgba(255,255,255,0.10);
    --text-main:   #F0F0FF;
    --text-dim:    rgba(240,240,255,0.5);
  }

  /* ── Stage wrapper ── */
  .qb-stage {
    background: var(--dark-bg);
    border-radius: 28px;
    max-width: 820px;
    margin: 0 auto;
    min-height: 560px;
    position: relative;
    overflow: hidden;
    box-shadow: 0 0 0 1px rgba(255,255,255,0.06), 0 40px 80px rgba(0,0,0,0.7);
  }
  .qb-stage::before {
    content: '';
    position: absolute; inset: 0;
    background: radial-gradient(ellipse 70% 60% at 50% 0%, rgba(191,95,255,0.18) 0%, transparent 65%),
                radial-gradient(ellipse 50% 40% at 80% 100%, rgba(0,245,255,0.10) 0%, transparent 60%);
    pointer-events: none; z-index: 0;
  }

  /* ── Glass card ── */
  .qb-card {
    position: relative; z-index: 1;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.09);
    border-radius: 22px;
    backdrop-filter: blur(20px);
    padding: 36px;
  }

  /* ── PIN Screen ── */
  .pin-center {
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    min-height: 520px; padding: 48px 24px;
    position: relative; z-index: 1;
  }
  .pin-logo {
    font-family: 'Boogaloo', cursive;
    font-size: 52px; line-height: 1;
    background: linear-gradient(135deg, var(--neon-yellow), var(--neon-pink), var(--neon-cyan));
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 0 20px rgba(255,60,172,0.35));
    margin-bottom: 6px;
  }
  .pin-sub {
    font-size: 14px; color: var(--text-dim);
    letter-spacing: 0.5px; margin-bottom: 40px;
  }
  .pin-box {
    background: rgba(0,0,0,0.5);
    border: 2px solid rgba(191,95,255,0.35);
    border-radius: 18px;
    width: 100%; max-width: 380px;
    padding: 32px;
    box-shadow: 0 0 40px rgba(191,95,255,0.12), inset 0 1px 0 rgba(255,255,255,0.06);
  }
  .pin-input {
    width: 100%;
    text-align: center;
    font-family: 'Boogaloo', cursive;
    font-size: 40px; letter-spacing: 10px;
    background: rgba(0,0,0,0.4);
    border: 2px solid rgba(255,255,255,0.12);
    border-radius: 14px;
    color: var(--neon-cyan);
    padding: 18px 12px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    margin-bottom: 20px;
    caret-color: var(--neon-cyan);
  }
  .pin-input::placeholder { color: rgba(0,245,255,0.2); }
  .pin-input:focus {
    border-color: var(--neon-cyan);
    box-shadow: 0 0 20px rgba(0,245,255,0.2);
  }
  .pin-btn {
    width: 100%; padding: 16px;
    font-family: 'Boogaloo', cursive;
    font-size: 22px; letter-spacing: 1px;
    background: linear-gradient(135deg, #BF5FFF, #FF3CAC);
    border: none; border-radius: 14px;
    color: #fff; cursor: pointer;
    display: flex; align-items: center; justify-content: center; gap: 10px;
    box-shadow: 0 6px 24px rgba(191,95,255,0.45);
    transition: all 0.2s;
  }
  .pin-btn:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 30px rgba(191,95,255,0.6);
  }
  .pin-btn:active { transform: translateY(0); }
  .pin-demo {
    margin-top: 16px; text-align: center;
    font-size: 13px; color: var(--text-dim);
  }
  .pin-demo strong { color: var(--neon-yellow); letter-spacing: 2px; font-size: 15px; }

  /* ── Lobby ── */
  .lobby-header {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 28px;
  }
  .lobby-title {
    font-family: 'Boogaloo', cursive;
    font-size: 28px;
    background: linear-gradient(90deg, var(--neon-cyan), var(--neon-purple));
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
  .lobby-count {
    display: flex; align-items: center; gap: 8px;
    background: rgba(0,245,255,0.08);
    border: 1px solid rgba(0,245,255,0.25);
    border-radius: 30px; padding: 7px 16px;
    font-size: 13px; font-weight: 800; color: var(--neon-cyan);
  }
  .lobby-status {
    text-align: center;
    padding: 20px;
    font-size: 14px; font-weight: 700;
    color: var(--text-dim);
    display: flex; align-items: center; justify-content: center; gap: 10px;
  }
  .lobby-countdown {
    font-family: 'Boogaloo', cursive;
    font-size: 56px; color: var(--neon-yellow);
    text-shadow: 0 0 30px rgba(255,225,53,0.6);
    animation: pulse-scale 1s ease-in-out infinite;
    display: block; text-align: center;
  }
  .player-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 14px; margin-top: 20px;
  }
  .player-card {
    border-radius: 16px;
    padding: 18px 10px;
    display: flex; flex-direction: column; align-items: center; gap: 10px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    transition: transform 0.25s, opacity 0.4s;
    animation: popIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .player-card.is-me {
    background: linear-gradient(135deg, rgba(0,245,255,0.1), rgba(191,95,255,0.1));
    border: 2px solid rgba(0,245,255,0.4);
    box-shadow: 0 0 20px rgba(0,245,255,0.15);
  }
  .player-avatar {
    width: 52px; height: 52px; border-radius: 50%;
    font-size: 26px;
    display: flex; align-items: center; justify-content: center;
    background: rgba(255,255,255,0.06);
    border: 2px solid rgba(255,255,255,0.1);
  }
  .player-avatar.is-me {
    background: rgba(0,245,255,0.15);
    border-color: var(--neon-cyan);
    box-shadow: 0 0 14px rgba(0,245,255,0.3);
  }
  .player-name {
    font-size: 13px; font-weight: 800; color: var(--text-main);
    text-align: center; word-break: break-word;
  }
  .player-name.is-me { color: var(--neon-cyan); }
  .you-badge {
    font-size: 9px; font-weight: 900; letter-spacing: 1px;
    background: rgba(0,245,255,0.15);
    color: var(--neon-cyan);
    border: 1px solid rgba(0,245,255,0.3);
    padding: 2px 8px; border-radius: 10px;
  }

  /* ── Game / Question ── */
  .game-wrap { position: relative; z-index: 1; padding: 32px; }
  .q-topbar {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 18px;
  }
  .q-num {
    font-size: 13px; font-weight: 800; letter-spacing: 0.5px;
    color: var(--text-dim);
    background: rgba(255,255,255,0.06);
    padding: 6px 14px; border-radius: 30px;
    border: 1px solid rgba(255,255,255,0.09);
  }
  .q-timer {
    display: flex; align-items: center; gap: 8px;
    font-family: 'Boogaloo', cursive;
    font-size: 26px;
  }
  .q-timer.danger { color: #FF3CAC; text-shadow: 0 0 12px rgba(255,60,172,0.7); animation: pulse-scale 0.6s ease-in-out infinite; }
  .q-timer.safe { color: var(--neon-cyan); }

  .q-progress-track {
    height: 6px; background: rgba(255,255,255,0.06);
    border-radius: 6px; overflow: hidden; margin-bottom: 28px;
  }
  .q-progress-fill {
    height: 100%; border-radius: 6px;
    transition: width 1s linear, background 0.5s;
  }
  .q-progress-fill.safe { background: linear-gradient(90deg, var(--neon-cyan), var(--neon-purple)); box-shadow: 0 0 10px rgba(0,245,255,0.5); }
  .q-progress-fill.danger { background: linear-gradient(90deg, var(--neon-pink), #ff6b6b); box-shadow: 0 0 10px rgba(255,60,172,0.6); }

  .q-bubble {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 20px; padding: 32px 28px;
    margin-bottom: 28px; text-align: center;
  }
  .q-text {
    font-family: 'Boogaloo', cursive;
    font-size: 22px; line-height: 1.45;
    color: var(--text-main);
  }

  .ans-grid {
    display: grid; grid-template-columns: 1fr 1fr;
    gap: 14px; margin-bottom: 20px;
  }
  .ans-btn {
    padding: 20px 16px; border-radius: 16px;
    font-family: 'Nunito', sans-serif;
    font-size: 15px; font-weight: 800;
    cursor: pointer; border: none;
    display: flex; align-items: center; gap: 12px;
    text-align: left; transition: all 0.18s;
    position: relative; overflow: hidden;
  }
  .ans-btn::before {
    content: ''; position: absolute; inset: 0;
    background: rgba(255,255,255,0); transition: background 0.18s;
  }
  .ans-btn:hover:not(:disabled)::before { background: rgba(255,255,255,0.06); }
  .ans-btn:hover:not(:disabled) { transform: translateY(-3px) scale(1.02); }
  .ans-btn:disabled { cursor: default; }
  .ans-btn.locked-out { opacity: 0.3; transform: scale(0.98); }
  .ans-btn.selected { transform: scale(1.03); }

  .ans-btn.color-red   { background: rgba(255,60,100,0.12);  border: 1.5px solid rgba(255,60,100,0.35);  color: #ffb3c0; }
  .ans-btn.color-blue  { background: rgba(56,132,255,0.12);  border: 1.5px solid rgba(56,132,255,0.35);  color: #a8c8ff; }
  .ans-btn.color-amber { background: rgba(255,185,0,0.12);   border: 1.5px solid rgba(255,185,0,0.35);   color: #ffe580; }
  .ans-btn.color-green { background: rgba(57,255,20,0.09);   border: 1.5px solid rgba(57,255,20,0.3);    color: #afffb0; }

  .ans-btn.selected.color-red   { background: rgba(255,60,100,0.25);  border-color: #ff3c64;  box-shadow: 0 0 20px rgba(255,60,100,0.35); color: #fff; }
  .ans-btn.selected.color-blue  { background: rgba(56,132,255,0.25);  border-color: #3884ff;  box-shadow: 0 0 20px rgba(56,132,255,0.35); color: #fff; }
  .ans-btn.selected.color-amber { background: rgba(255,185,0,0.25);   border-color: #ffb900;  box-shadow: 0 0 20px rgba(255,185,0,0.35);  color: #fff; }
  .ans-btn.selected.color-green { background: rgba(57,255,20,0.2);    border-color: #39ff14;  box-shadow: 0 0 20px rgba(57,255,20,0.3);   color: #fff; }

  .ans-mark {
    width: 36px; height: 36px; border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px; flex-shrink: 0;
    background: rgba(0,0,0,0.25);
  }

  .ans-waiting {
    text-align: center; font-size: 13px; font-weight: 700;
    color: var(--text-dim); padding: 12px;
    display: flex; align-items: center; justify-content: center; gap: 8px;
  }

  .result-banner {
    border-radius: 18px; padding: 22px 24px;
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
    animation: slideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .result-banner.correct {
    background: linear-gradient(135deg, rgba(57,255,20,0.12), rgba(0,245,255,0.07));
    border: 2px solid rgba(57,255,20,0.4);
    box-shadow: 0 0 30px rgba(57,255,20,0.12);
  }
  .result-banner.wrong {
    background: linear-gradient(135deg, rgba(255,60,100,0.12), rgba(255,100,100,0.07));
    border: 2px solid rgba(255,60,100,0.4);
    box-shadow: 0 0 30px rgba(255,60,100,0.12);
  }
  .result-title {
    font-family: 'Boogaloo', cursive;
    font-size: 22px; margin: 0 0 4px;
  }
  .result-title.correct { color: var(--neon-green); text-shadow: 0 0 12px rgba(57,255,20,0.5); }
  .result-title.wrong   { color: #FF6B8A; text-shadow: 0 0 12px rgba(255,60,100,0.4); }
  .result-sub { font-size: 13px; color: var(--text-dim); margin: 0; }
  .result-sub strong { color: var(--text-main); }

  .next-btn {
    display: flex; align-items: center; gap: 8px;
    font-family: 'Boogaloo', cursive; font-size: 18px;
    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
    color: #fff; border: none; border-radius: 12px;
    padding: 12px 22px; cursor: pointer;
    box-shadow: 0 4px 16px rgba(99,102,241,0.4);
    transition: all 0.2s; white-space: nowrap; flex-shrink: 0;
  }
  .next-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 22px rgba(99,102,241,0.55); }

  /* ── Leaderboard ── */
  .lb-header {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 24px; padding-bottom: 16px;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }
  .lb-title {
    font-family: 'Boogaloo', cursive; font-size: 26px;
    background: linear-gradient(90deg, var(--neon-yellow), #ffb347);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    display: flex; align-items: center; gap: 10px;
  }
  .lb-q { font-size: 12px; color: var(--text-dim); background: rgba(255,255,255,0.05); padding: 4px 12px; border-radius: 20px; }
  .lb-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 20px; border-radius: 16px; margin-bottom: 10px;
    border: 1px solid rgba(255,255,255,0.06);
    background: rgba(255,255,255,0.02);
    transition: transform 0.2s;
    animation: slideUp 0.3s ease both;
  }
  .lb-row.is-me {
    background: linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.12));
    border: 2px solid rgba(99,102,241,0.45);
    box-shadow: 0 0 20px rgba(99,102,241,0.15);
    transform: scale(1.02);
  }
  .lb-row.rank-1 { background: linear-gradient(135deg, rgba(255,225,53,0.12), rgba(255,180,0,0.06)); border-color: rgba(255,225,53,0.35); }
  .lb-row.rank-2 { background: linear-gradient(135deg, rgba(203,213,225,0.1), transparent); border-color: rgba(203,213,225,0.25); }
  .lb-row.rank-3 { background: linear-gradient(135deg, rgba(202,138,4,0.1), transparent); border-color: rgba(202,138,4,0.2); }
  .lb-rank-badge {
    width: 30px; height: 30px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: 900; flex-shrink: 0;
  }
  .lb-rank-badge.r1 { background: var(--neon-yellow); color: #0a0a1a; }
  .lb-rank-badge.r2 { background: #cbd5e1; color: #0a0a1a; }
  .lb-rank-badge.r3 { background: #b45309; color: #fff; }
  .lb-rank-badge.rn { background: rgba(255,255,255,0.08); color: var(--text-dim); }
  .lb-player-name { font-size: 14px; font-weight: 800; color: var(--text-main); display: flex; align-items: center; gap: 8px; }
  .lb-player-name.is-me { color: #818cf8; }
  .me-pill { font-size: 9px; background: rgba(99,102,241,0.2); color: #818cf8; border: 1px solid rgba(99,102,241,0.3); padding: 2px 7px; border-radius: 10px; font-weight: 900; }
  .lb-score { font-family: 'Boogaloo', cursive; font-size: 18px; color: var(--text-main); }
  .lb-score.is-me { color: #818cf8; }
  .lb-next {
    width: 100%; padding: 16px; margin-top: 24px;
    font-family: 'Boogaloo', cursive; font-size: 20px; letter-spacing: 0.5px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    border: none; border-radius: 14px; color: #fff; cursor: pointer;
    box-shadow: 0 4px 20px rgba(99,102,241,0.45);
    display: flex; align-items: center; justify-content: center; gap: 10px;
    transition: all 0.2s;
  }
  .lb-next:hover { transform: translateY(-3px); box-shadow: 0 8px 28px rgba(99,102,241,0.6); }

  /* ── Podium ── */
  .podium-wrap { text-align: center; position: relative; z-index: 1; padding: 40px 32px; }
  .podium-emoji { font-size: 64px; margin-bottom: 12px; display: block; animation: bounce 2s ease-in-out infinite; }
  .podium-headline {
    font-family: 'Boogaloo', cursive; font-size: 36px; margin: 0 0 6px;
    background: linear-gradient(135deg, var(--neon-cyan), var(--neon-purple), var(--neon-pink));
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
  .podium-sub { font-size: 14px; color: var(--text-dim); margin: 0 0 40px; }
  .podium-stage {
    display: flex; justify-content: center; align-items: flex-end;
    gap: 14px; height: 200px; margin-bottom: 36px;
  }
  .podium-col { display: flex; flex-direction: column; align-items: center; }
  .podium-name {
    font-size: 13px; font-weight: 800; color: var(--text-main);
    margin-bottom: 10px; max-width: 100px;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .podium-name.first { color: var(--neon-yellow); font-size: 15px; }
  .podium-block {
    border-radius: 14px 14px 0 0;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 6px;
  }
  .podium-block.first  { width: 140px; height: 130px; background: linear-gradient(to top, rgba(255,225,53,0.2), rgba(255,225,53,0.05)); border: 2px solid rgba(255,225,53,0.5); box-shadow: 0 -8px 30px rgba(255,225,53,0.2); }
  .podium-block.second { width: 115px; height: 90px;  background: linear-gradient(to top, rgba(203,213,225,0.15), rgba(203,213,225,0.02)); border: 1px solid rgba(203,213,225,0.35); }
  .podium-block.third  { width: 100px; height: 65px;  background: linear-gradient(to top, rgba(202,138,4,0.12), rgba(202,138,4,0.01)); border: 1px solid rgba(202,138,4,0.3); }
  .podium-rank {
    font-family: 'Boogaloo', cursive; font-size: 28px;
  }
  .podium-rank.first  { color: var(--neon-yellow); text-shadow: 0 0 16px rgba(255,225,53,0.6); font-size: 36px; }
  .podium-rank.second { color: #e2e8f0; }
  .podium-rank.third  { color: #ca8a04; }
  .podium-pts { font-size: 12px; font-weight: 800; opacity: 0.7; color: var(--text-main); }
  .score-card {
    display: inline-flex; align-items: center; gap: 14px;
    background: linear-gradient(135deg, rgba(57,255,20,0.1), rgba(0,245,255,0.08));
    border: 1px solid rgba(57,255,20,0.25);
    padding: 16px 32px; border-radius: 16px;
    box-shadow: 0 0 24px rgba(57,255,20,0.1);
    margin-bottom: 32px;
  }
  .score-label { font-size: 14px; font-weight: 700; color: var(--text-dim); }
  .score-val { font-family: 'Boogaloo', cursive; font-size: 28px; color: var(--neon-green); text-shadow: 0 0 12px rgba(57,255,20,0.4); }
  .replay-btn {
    font-family: 'Boogaloo', cursive; font-size: 20px; letter-spacing: 0.5px;
    background: rgba(255,255,255,0.06); color: var(--text-main);
    border: 1px solid rgba(255,255,255,0.14); border-radius: 14px;
    padding: 14px 40px; cursor: pointer; transition: all 0.2s;
  }
  .replay-btn:hover { background: rgba(255,255,255,0.1); transform: translateY(-2px); }

  /* ── Spinner ── */
  .spinner {
    width: 16px; height: 16px; border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.1);
    border-top-color: var(--neon-cyan);
    animation: spin 0.8s linear infinite;
    flex-shrink: 0;
  }

  /* ── Keyframes ── */
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes pulse-scale { 0%,100% { transform: scale(1); } 50% { transform: scale(1.1); } }
  @keyframes popIn {
    from { opacity: 0; transform: scale(0.5) translateY(10px); }
    to   { opacity: 1; transform: scale(1) translateY(0); }
  }
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes bounce {
    0%,100% { transform: translateY(0); }
    40%     { transform: translateY(-16px); }
    60%     { transform: translateY(-8px); }
  }
  @keyframes fadeIn {
    from { opacity: 0; } to { opacity: 1; }
  }
`;

const ANSWER_COLORS = ['color-red', 'color-blue', 'color-amber', 'color-green'];
const ANSWER_MARKS  = ['🔺', '🔷', '💛', '🟢'];

const QuizBattle = () => {
  const { user } = useAuth();
  const studentName = user?.name || user?.fullName || "Aarav Sharma";

  const [step, setStep] = useState('pin');
  const [pin, setPin] = useState('');
  const [lobbyPlayers, setLobbyPlayers] = useState([studentName]);
  const [lobbyCountdown, setLobbyCountdown] = useState(null);
  const [gameQuestions, setGameQuestions] = useState([]);
  const [quizTitle, setQuizTitle] = useState('');
  const [qIndex, setQIndex] = useState(0);
  const [timer, setTimer] = useState(15);
  const [selectedAns, setSelectedAns] = useState(null);
  const [locked, setLocked] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [scores, setScores] = useState({
    [studentName]: 0, "Rohan Verma": 0, "Sneha Patel": 0, "Diya Kapoor": 0, "Karan Mehta": 0
  });

  const timerRef    = useRef(null);
  const lobbyRef    = useRef(null);

  useEffect(() => () => {
    clearInterval(timerRef.current);
    clearInterval(lobbyRef.current);
  }, []);

  const handleJoinGame = (e) => {
    e.preventDefault();
    const saved = localStorage.getItem('quizzes');
    let quizList = saved ? JSON.parse(saved) : [{
      title: "General Science Mid-term Quiz",
      pin: "555888",
      questions: [
        { text: "Which planet is called the Red Planet?", options: ["Jupiter","Mars","Venus","Saturn"], correct: 1, points: 1000 },
        { text: "What is the chemical formula of water?", options: ["CO₂","H₂O","H₂SO₄","NaCl"], correct: 1, points: 1000 },
        { text: "Which organ pumps blood in the body?", options: ["Lungs","Brain","Liver","Heart"], correct: 3, points: 1000 }
      ]
    }];
    if (!saved) localStorage.setItem('quizzes', JSON.stringify(quizList));

    const found = quizList.find(q => q.pin === pin);
    if (!found) { alert("Invalid Game PIN!"); return; }
    setQuizTitle(found.title);
    setGameQuestions(found.questions);
    setStep('lobby');
    setLobbyPlayers([studentName]);
    clearInterval(lobbyRef.current);

    const names = ["Rohan Verma","Sneha Patel","Diya Kapoor","Karan Mehta"];
    let i = 0;
    lobbyRef.current = setInterval(() => {
      if (i < names.length) { setLobbyPlayers(p => [...p, names[i++]]); }
      else {
        clearInterval(lobbyRef.current);
        let c = 3; setLobbyCountdown(c);
        const ci = setInterval(() => { c--; if (c > 0) setLobbyCountdown(c); else { clearInterval(ci); startGame(found.questions); } }, 1000);
      }
    }, 1200);
  };

  const startGame = (qs) => { setStep('game'); setQIndex(0); startQ(0, qs); };

  const startQ = (idx, qs = gameQuestions) => {
    setSelectedAns(null); setLocked(false); setShowResult(false); setTimer(15);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimer(p => {
        if (p > 1) return p - 1;
        clearInterval(timerRef.current);
        revealResult(idx, null, 0, qs);
        return 0;
      });
    }, 1000);
  };

  const handleAnswerClick = (i) => {
    if (locked) return;
    const t = 15 - timer;
    setSelectedAns(i); setLocked(true);
    setTimeout(() => { clearInterval(timerRef.current); revealResult(qIndex, i, t); }, 800);
  };

  const revealResult = (idx, userAns, timeTaken, qs = gameQuestions) => {
    setShowResult(true);
    const correct = qs[idx].correct;
    const pts = { ...scores };
    if (userAns === correct) pts[studentName] += Math.max(200, Math.round(1000 - timeTaken * 30));
    Object.keys(pts).forEach(p => {
      if (p !== studentName && Math.random() < 0.75)
        pts[p] += Math.round(1000 - (Math.random() * 8 + 1) * 30);
    });
    setScores(pts);
  };

  const handleNext = () => {
    if (step === 'game') { setStep('leaderboard'); }
    else if (step === 'leaderboard') {
      const n = qIndex + 1;
      if (n < gameQuestions.length) { setQIndex(n); setStep('game'); startQ(n); }
      else setStep('podium');
    }
  };

  const handleRestart = () => {
    setScores({ [studentName]:0,"Rohan Verma":0,"Sneha Patel":0,"Diya Kapoor":0,"Karan Mehta":0 });
    setPin(''); setStep('pin');
  };

  const sortedRankings = Object.entries(scores).sort((a,b) => b[1]-a[1]);

  const rankClass = (i) => ['r1','r2','r3'][i] || 'rn';
  const rowRankClass = (i) => ['rank-1','rank-2','rank-3'][i] || '';

  return (
    <>
      <style>{styles}</style>
      <div className="qb-root">
        <div className="page-header">
          <h1>Live Quiz Battle</h1>
          <p>Challenge your classmates in real-time academic quiz battles</p>
        </div>

        <div className="qb-stage">

          {/* ─── PIN ─── */}
          {step === 'pin' && (
            <div className="pin-center">
              <div className="pin-logo">QuizBattle</div>
              <p className="pin-sub">Real-time multiplayer quiz battles</p>
              <div className="pin-box">
                <form onSubmit={handleJoinGame}>
                  <input
                    className="pin-input"
                    type="text"
                    placeholder="000000"
                    value={pin}
                    onChange={e => setPin(e.target.value.replace(/\D/g,'').substring(0,6))}
                    required
                    autoFocus
                  />
                  <button type="submit" className="pin-btn">
                    <Play size={20} fill="white" /> Enter the Arena
                  </button>
                </form>
                <p className="pin-demo">Demo PIN: <strong>555888</strong></p>
              </div>
            </div>
          )}

          {/* ─── LOBBY ─── */}
          {step === 'lobby' && (
            <div className="qb-card" style={{margin:'24px'}}>
              <div className="lobby-header">
                <div>
                  <p style={{fontSize:'11px',color:'var(--neon-purple)',fontWeight:800,letterSpacing:'1px',textTransform:'uppercase',margin:'0 0 4px'}}>QUIZ BATTLE LOBBY</p>
                  <h2 className="lobby-title">{quizTitle}</h2>
                  <span style={{fontSize:'13px',color:'var(--neon-cyan)',fontWeight:700}}>
                    🔑 PIN: <span style={{fontFamily:'monospace',background:'rgba(0,245,255,0.08)',padding:'2px 8px',borderRadius:'6px',border:'1px solid rgba(0,245,255,0.2)'}}>{pin}</span>
                  </span>
                </div>
                <div className="lobby-count">
                  <Users size={15}/> {lobbyPlayers.length} / 5
                </div>
              </div>

              <div className="lobby-status">
                {lobbyCountdown !== null ? (
                  <div style={{textAlign:'center',width:'100%'}}>
                    <p style={{fontSize:'14px',fontWeight:800,color:'var(--neon-pink)',margin:'0 0 6px',letterSpacing:'1px'}}>⚡ GET READY!</p>
                    <span className="lobby-countdown">{lobbyCountdown}</span>
                  </div>
                ) : (
                  <><div className="spinner"/><span>Waiting for classmates…</span></>
                )}
              </div>

              <div className="player-grid">
                {lobbyPlayers.map((p, idx) => {
                  const isMe = p === studentName;
                  return (
                    <div key={idx} className={`player-card${isMe?' is-me':''}`} style={{animationDelay:`${idx*0.05}s`}}>
                      <div className={`player-avatar${isMe?' is-me':''}`}>{isMe?'👑':'👤'}</div>
                      <span className={`player-name${isMe?' is-me':''}`}>{p.split(' ')[0]}</span>
                      {isMe && <span className="you-badge">YOU</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ─── GAME ─── */}
          {step === 'game' && gameQuestions.length > 0 && (
            <div className="game-wrap">
              <div className="q-progress-track">
                <div
                  className={`q-progress-fill ${timer<=5?'danger':'safe'}`}
                  style={{width:`${(timer/15)*100}%`}}
                />
              </div>
              <div className="q-topbar">
                <span className="q-num">Question {qIndex+1} of {gameQuestions.length}</span>
                <div className={`q-timer ${timer<=5?'danger':'safe'}`}>
                  <Timer size={20}/>
                  {timer}s
                </div>
              </div>

              <div className="q-bubble">
                <p className="q-text">{gameQuestions[qIndex].text}</p>
              </div>

              <div className="ans-grid">
                {gameQuestions[qIndex].options.map((opt, i) => {
                  const isSelected = selectedAns === i;
                  const isLocked = locked && !isSelected;
                  return (
                    <button
                      key={i}
                      className={`ans-btn ${ANSWER_COLORS[i]}${isSelected?' selected':''}${isLocked?' locked-out':''}`}
                      disabled={locked}
                      onClick={() => handleAnswerClick(i)}
                    >
                      <span className="ans-mark">{ANSWER_MARKS[i]}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {locked && !showResult && (
                <div className="ans-waiting">
                  <div className="spinner"/>
                  Answer locked — awaiting classmates…
                </div>
              )}

              {showResult && (() => {
                const isCorrect = gameQuestions[qIndex].correct === selectedAns;
                return (
                  <div className={`result-banner ${isCorrect?'correct':'wrong'}`}>
                    <div style={{display:'flex',alignItems:'center',gap:'16px'}}>
                      {isCorrect
                        ? <CheckCircle size={44} style={{color:'var(--neon-green)',filter:'drop-shadow(0 0 10px rgba(57,255,20,0.5))',flexShrink:0}}/>
                        : <XCircle    size={44} style={{color:'#FF6B8A',filter:'drop-shadow(0 0 10px rgba(255,60,100,0.5))',flexShrink:0}}/>
                      }
                      <div>
                        <p className={`result-title ${isCorrect?'correct':'wrong'}`}>
                          {isCorrect ? '🎉 CORRECT!' : '❌ WRONG!'}
                        </p>
                        <p className="result-sub">
                          Correct answer: <strong>{gameQuestions[qIndex].options[gameQuestions[qIndex].correct]}</strong>
                        </p>
                      </div>
                    </div>
                    <button className="next-btn" onClick={handleNext}>Next <ArrowRight size={16}/></button>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ─── LEADERBOARD ─── */}
          {step === 'leaderboard' && (
            <div className="qb-card" style={{margin:'24px'}}>
              <div className="lb-header">
                <h3 className="lb-title"><Trophy size={22}/> Standings</h3>
                <span className="lb-q">After Q{qIndex+1}</span>
              </div>
              {sortedRankings.map(([player, score], ri) => {
                const isMe = player === studentName;
                return (
                  <div key={player} className={`lb-row ${rowRankClass(ri)}${isMe?' is-me':''}`} style={{animationDelay:`${ri*0.07}s`}}>
                    <div style={{display:'flex',alignItems:'center',gap:'14px'}}>
                      <div className={`lb-rank-badge ${rankClass(ri)}`}>{ri+1}</div>
                      <span className={`lb-player-name${isMe?' is-me':''}`}>
                        {player}
                        {isMe && <span className="me-pill">YOU</span>}
                      </span>
                    </div>
                    <span className={`lb-score${isMe?' is-me':''}`}>{score.toLocaleString()} pts</span>
                  </div>
                );
              })}
              <button className="lb-next" onClick={handleNext}>
                {qIndex+1 < gameQuestions.length ? (<>Next Question <ArrowRight size={18}/></>) : (<><Star size={18}/> See Final Results</>)}
              </button>
            </div>
          )}

          {/* ─── PODIUM ─── */}
          {step === 'podium' && (
            <div className="podium-wrap">
              <span className="podium-emoji">🏆</span>
              <h2 className="podium-headline">Quiz Finished!</h2>
              <p className="podium-sub">Here are your final standings</p>

              <div className="podium-stage">
                {/* 2nd */}
                <div className="podium-col">
                  <p className="podium-name">{sortedRankings[1]?.[0].split(' ')[0]}</p>
                  <div className="podium-block second">
                    <span className="podium-rank second">2nd</span>
                    <span className="podium-pts">{sortedRankings[1]?.[1].toLocaleString()}</span>
                  </div>
                </div>
                {/* 1st */}
                <div className="podium-col">
                  <p className="podium-name first">👑 {sortedRankings[0]?.[0].split(' ')[0]}</p>
                  <div className="podium-block first">
                    <span className="podium-rank first">1st</span>
                    <span className="podium-pts">{sortedRankings[0]?.[1].toLocaleString()}</span>
                  </div>
                </div>
                {/* 3rd */}
                <div className="podium-col">
                  <p className="podium-name">{sortedRankings[2]?.[0].split(' ')[0]}</p>
                  <div className="podium-block third">
                    <span className="podium-rank third">3rd</span>
                    <span className="podium-pts">{sortedRankings[2]?.[1].toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="score-card">
                <span className="score-label">Your Final Score</span>
                <span className="score-val">{scores[studentName].toLocaleString()} pts</span>
              </div>

              <br/>
              <button className="replay-btn" onClick={handleRestart}>🔄 Play Again</button>
            </div>
          )}

        </div>
      </div>
    </>
  );
};

export default QuizBattle;
