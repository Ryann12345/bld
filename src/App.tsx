import { useGame } from './hooks/useGame';
import { MonitorScreen } from './components/MonitorScreen';
import { CashierArea } from './components/CashierArea';
import { ShelfStatus } from './components/ShelfStatus';
import { StartScreen } from './components/StartScreen';
import { NightReport } from './components/NightReport';
import styles from './App.module.css';

function App() {
  const {
    gamePhase,
    score,
    remainingTime,
    monitorAnomalies,
    cashierAnomalies,
    shelfAnomalies,
    feedbacks,
    stats,
    report,
    startGame,
    handleClickAnomaly,
    handleWrongClick,
  } = useGame();

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${String(secs).padStart(2, '0')}`;
  };

  const getFeedbackClass = (type: string) => {
    switch (type) {
      case 'correct': return styles.feedbackCorrect;
      case 'wrong': return styles.feedbackWrong;
      case 'missed': return styles.feedbackMissed;
      default: return '';
    }
  };

  const getFeedbackIcon = (type: string) => {
    switch (type) {
      case 'correct': return '✅';
      case 'wrong': return '❌';
      case 'missed': return '⚠️';
      default: return '';
    }
  };

  if (gamePhase === 'start') {
    return <StartScreen onStart={startGame} />;
  }

  return (
    <div className={styles.app}>
      <div className={styles.gameContainer}>
        <div className={styles.header}>
          <div className={styles.leftHeader}>
            <div className={styles.gameTitle}>🏪 便利店夜班找茬</div>
            <div className={styles.timeDisplay}>
              <span className={styles.timeIcon}>⏰</span>
              <span className={styles.timeValue}>{formatTime(remainingTime)}</span>
            </div>
          </div>
          <div className={styles.rightHeader}>
            <div className={styles.scoreDisplay}>
              <span className={styles.scoreIcon}>💰</span>
              <span className={styles.scoreValue}>{score}</span>
            </div>
            <div className={styles.complaintDisplay}>
              <span className={styles.complaintIcon}>📋</span>
              <span className={styles.complaintValue}>{stats.complaints}</span>
            </div>
          </div>
        </div>

        <div className={styles.mainContent}>
          <div className={styles.panel}>
            <MonitorScreen
              anomalies={monitorAnomalies}
              onAnomalyClick={handleClickAnomaly}
              onWrongClick={handleWrongClick}
              disabled={gamePhase !== 'playing'}
            />
          </div>

          <div className={styles.panel}>
            <CashierArea
              anomalies={cashierAnomalies}
              onAnomalyClick={handleClickAnomaly}
              onWrongClick={handleWrongClick}
              disabled={gamePhase !== 'playing'}
            />
          </div>

          <div className={styles.panel}>
            <ShelfStatus
              anomalies={shelfAnomalies}
              onAnomalyClick={handleClickAnomaly}
              onWrongClick={handleWrongClick}
              disabled={gamePhase !== 'playing'}
            />
          </div>
        </div>
      </div>

      <div className={styles.feedbackContainer}>
        {feedbacks.map((feedback) => (
          <div
            key={feedback.id}
            className={`${styles.feedback} ${getFeedbackClass(feedback.type)}`}
          >
            {getFeedbackIcon(feedback.type)} {feedback.message}
          </div>
        ))}
      </div>

      {gamePhase === 'ended' && report && (
        <NightReport report={report} onRestart={startGame} />
      )}
    </div>
  );
}

export default App;
