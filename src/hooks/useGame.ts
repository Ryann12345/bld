import { useState, useEffect, useCallback, useRef } from 'react';
import { GamePhase, Anomaly, AnomalyType, AreaType, Feedback, GameStats, NightReport } from '../types';

const ANOMALY_CONFIG: Record<AnomalyType, { title: string; description: string; points: number; timeLimit: number; area: AreaType }> = {
  suspicious_customer: { title: '可疑顾客', description: '顾客行为异常，需要注意', points: 10, timeLimit: 8000, area: 'monitor' },
  stealing: { title: '偷拿商品', description: '顾客正在偷拿商品！', points: 20, timeLimit: 5000, area: 'monitor' },
  suspicious_action: { title: '可疑动作', description: '顾客有可疑动作', points: 15, timeLimit: 6000, area: 'monitor' },
  price_mismatch: { title: '价格错误', description: '商品价格显示错误', points: 10, timeLimit: 10000, area: 'cashier' },
  queue: { title: '排队过长', description: '收银台排队人数过多', points: 15, timeLimit: 8000, area: 'cashier' },
  customer_urgent: { title: '顾客催促', description: '顾客正在催促结账', points: 12, timeLimit: 6000, area: 'cashier' },
  expired: { title: '过期商品', description: '货架上有过期商品', points: 15, timeLimit: 12000, area: 'shelf' },
  out_of_stock: { title: '缺货', description: '货架商品缺货', points: 10, timeLimit: 15000, area: 'shelf' },
  price_tag_missing: { title: '价格标签缺失', description: '商品缺少价格标签', points: 8, timeLimit: 10000, area: 'shelf' },
};

const GAME_DURATION = 180000; // 3分钟

export function useGame() {
  const [gamePhase, setGamePhase] = useState<GamePhase>('start');
  const [score, setScore] = useState(0);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    correctClicks: 0,
    wrongClicks: 0,
    missedAnomalies: 0,
    complaints: 0,
    gameTime: 0,
  });
  const [remainingTime, setRemainingTime] = useState(GAME_DURATION);
  const [report, setReport] = useState<NightReport | null>(null);

  const gameStartTimeRef = useRef<number>(0);
  const anomalyIdCounterRef = useRef(0);
  const feedbackIdCounterRef = useRef(0);

  const generateAnomaly = useCallback((): Anomaly => {
    const types = Object.keys(ANOMALY_CONFIG) as AnomalyType[];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const config = ANOMALY_CONFIG[randomType];
    
    return {
      id: `anomaly-${++anomalyIdCounterRef.current}`,
      type: randomType,
      area: config.area,
      title: config.title,
      description: config.description,
      points: config.points,
      timeLimit: config.timeLimit,
      createdAt: Date.now(),
      isClicked: false,
      isMissed: false,
    };
  }, []);

  const addFeedback = useCallback((type: 'correct' | 'wrong' | 'missed', message: string, points: number) => {
    const feedback: Feedback = {
      id: `feedback-${++feedbackIdCounterRef.current}`,
      type,
      message,
      points,
    };
    setFeedbacks(prev => [...prev, feedback]);
    setTimeout(() => {
      setFeedbacks(prev => prev.filter(f => f.id !== feedback.id));
    }, 2000);
  }, []);

  const startGame = useCallback(() => {
    setGamePhase('playing');
    setScore(0);
    setAnomalies([]);
    setFeedbacks([]);
    setStats({
      score: 0,
      correctClicks: 0,
      wrongClicks: 0,
      missedAnomalies: 0,
      complaints: 0,
      gameTime: 0,
    });
    setRemainingTime(GAME_DURATION);
    setReport(null);
    gameStartTimeRef.current = Date.now();
    anomalyIdCounterRef.current = 0;
    feedbackIdCounterRef.current = 0;
  }, []);

  const endGame = useCallback(() => {
    setGamePhase('ended');
    
    const totalAttempts = stats.correctClicks + stats.wrongClicks;
    const correctRate = totalAttempts > 0 ? (stats.correctClicks / totalAttempts) * 100 : 0;
    
    let grade = 'F';
    if (score >= 500) grade = 'S';
    else if (score >= 400) grade = 'A';
    else if (score >= 300) grade = 'B';
    else if (score >= 200) grade = 'C';
    else if (score >= 100) grade = 'D';

    const monitorCorrect = stats.correctClicks;
    const cashierCorrect = 0;
    const shelfCorrect = 0;

    setReport({
      totalScore: score,
      grade,
      correctRate,
      complaints: stats.complaints,
      details: {
        monitor: { correct: monitorCorrect, wrong: stats.wrongClicks, missed: stats.missedAnomalies },
        cashier: { correct: cashierCorrect, wrong: 0, missed: 0 },
        shelf: { correct: shelfCorrect, wrong: 0, missed: 0 },
      },
    });
  }, [score, stats]);

  const handleClickAnomaly = useCallback((anomalyId: string) => {
    if (gamePhase !== 'playing') return;

    const anomaly = anomalies.find(a => a.id === anomalyId);
    if (!anomaly || anomaly.isClicked || anomaly.isMissed) return;

    setAnomalies(prev => prev.map(a => 
      a.id === anomalyId ? { ...a, isClicked: true } : a
    ));

    setScore(prev => prev + anomaly.points);
    setStats(prev => ({ ...prev, score: prev.score + anomaly.points, correctClicks: prev.correctClicks + 1 }));
    addFeedback('correct', `发现${anomaly.title}！+${anomaly.points}分`, anomaly.points);
  }, [gamePhase, anomalies, addFeedback]);

  const handleWrongClick = useCallback(() => {
    if (gamePhase !== 'playing') return;

    const penalty = -5;
    setScore(prev => Math.max(0, prev + penalty));
    setStats(prev => ({ ...prev, score: Math.max(0, prev.score + penalty), wrongClicks: prev.wrongClicks + 1 }));
    addFeedback('wrong', '误判！-5分', penalty);
  }, [gamePhase, addFeedback]);

  // 游戏计时器
  useEffect(() => {
    if (gamePhase !== 'playing') return;

    const timer = setInterval(() => {
      const elapsed = Date.now() - gameStartTimeRef.current;
      const remaining = GAME_DURATION - elapsed;

      if (remaining <= 0) {
        setRemainingTime(0);
        endGame();
        clearInterval(timer);
      } else {
        setRemainingTime(remaining);
        setStats(prev => ({ ...prev, gameTime: elapsed }));
      }
    }, 100);

    return () => clearInterval(timer);
  }, [gamePhase, endGame]);

  // 生成异常事件
  useEffect(() => {
    if (gamePhase !== 'playing') return;

    const spawnAnomaly = () => {
      const newAnomaly = generateAnomaly();
      setAnomalies(prev => [...prev, newAnomaly]);
    };

    // 初始生成几个异常
    for (let i = 0; i < 3; i++) {
      setTimeout(() => spawnAnomaly(), i * 2000);
    }

    // 定期生成新异常
    const interval = setInterval(() => {
      if (Math.random() > 0.3) {
        spawnAnomaly();
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [gamePhase, generateAnomaly]);

  // 检查超时的异常
  useEffect(() => {
    if (gamePhase !== 'playing') return;

    const checkTimeouts = () => {
      const now = Date.now();
      
      setAnomalies(prev => {
        const updated = prev.map(anomaly => {
          if (!anomaly.isClicked && !anomaly.isMissed && now - anomaly.createdAt > anomaly.timeLimit) {
            const penalty = -anomaly.points;
            setScore(s => Math.max(0, s + penalty));
            setStats(s => ({ 
              ...s, 
              score: Math.max(0, s.score + penalty),
              missedAnomalies: s.missedAnomalies + 1,
              complaints: s.complaints + 1 
            }));
            addFeedback('missed', `漏判${anomaly.title}！投诉+1，${penalty}分`, penalty);
            return { ...anomaly, isMissed: true };
          }
          return anomaly;
        });
        return updated;
      });
    };

    const interval = setInterval(checkTimeouts, 500);
    return () => clearInterval(interval);
  }, [gamePhase, addFeedback]);

  // 清理已处理的异常
  useEffect(() => {
    if (gamePhase !== 'playing') return;

    const cleanup = () => {
      const now = Date.now();
      setAnomalies(prev => prev.filter(a => {
        if (a.isClicked || a.isMissed) {
          return now - a.createdAt < 5000;
        }
        return true;
      }));
    };

    const interval = setInterval(cleanup, 1000);
    return () => clearInterval(interval);
  }, [gamePhase]);

  const monitorAnomalies = anomalies.filter(a => a.area === 'monitor' && !a.isClicked && !a.isMissed);
  const cashierAnomalies = anomalies.filter(a => a.area === 'cashier' && !a.isClicked && !a.isMissed);
  const shelfAnomalies = anomalies.filter(a => a.area === 'shelf' && !a.isClicked && !a.isMissed);

  return {
    gamePhase,
    score,
    remainingTime,
    anomalies,
    monitorAnomalies,
    cashierAnomalies,
    shelfAnomalies,
    feedbacks,
    stats,
    report,
    startGame,
    endGame,
    handleClickAnomaly,
    handleWrongClick,
  };
}
