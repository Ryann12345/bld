import { useState, useEffect, useCallback, useRef } from 'react';
import { GamePhase, Feedback, GameStats, NightReport, Customer, ShelfProduct, CashierEvent } from '../types';

const CUSTOMER_ICONS = ['👨', '👩', '🧑', '👴', '👵', '🧔', '👱', '👲'];
const CUSTOMER_NAMES = ['张先生', '李女士', '王同学', '赵阿姨', '刘叔叔', '陈小姐', '周先生', '吴女士'];

const PRODUCT_DATA = [
  { name: '可口可乐', icon: '🥤', price: '3.50' },
  { name: '农夫山泉', icon: '💧', price: '2.00' },
  { name: '康师傅泡面', icon: '🍜', price: '5.50' },
  { name: '乐事薯片', icon: '🥔', price: '8.50' },
  { name: '德芙巧克力', icon: '🍫', price: '12.00' },
  { name: '奥利奥饼干', icon: '🍪', price: '9.50' },
  { name: '旺仔牛奶', icon: '🥛', price: '5.00' },
  { name: '绿箭口香糖', icon: '🟢', price: '3.00' },
  { name: '飘柔洗发水', icon: '🧴', price: '25.50' },
  { name: '高露洁牙膏', icon: '🪥', price: '12.50' },
  { name: '清风纸巾', icon: '🧻', price: '8.00' },
  { name: '舒肤佳香皂', icon: '🧼', price: '5.50' },
];

const GAME_DURATION = 180000;

export function useGame() {
  const [gamePhase, setGamePhase] = useState<GamePhase>('start');
  const [score, setScore] = useState(0);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    correctClicks: 0,
    wrongClicks: 0,
    missedAnomalies: 0,
    complaints: 0,
    gameTime: 0,
    monitorCorrect: 0,
    monitorWrong: 0,
    monitorMissed: 0,
    cashierCorrect: 0,
    cashierWrong: 0,
    cashierMissed: 0,
    shelfCorrect: 0,
    shelfWrong: 0,
    shelfMissed: 0,
  });
  const [remainingTime, setRemainingTime] = useState(GAME_DURATION);
  const [report, setReport] = useState<NightReport | null>(null);
  
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [shelfProducts, setShelfProducts] = useState<ShelfProduct[]>([]);
  const [cashierEvents, setCashierEvents] = useState<CashierEvent[]>([]);

  const gameStartTimeRef = useRef<number>(0);
  const anomalyIdCounterRef = useRef(0);
  const feedbackIdCounterRef = useRef(0);

  const generateCustomer = useCallback((isAnomaly: boolean, index: number): Customer => {
    const types: Array<'normal' | 'stealing' | 'loitering' | 'suspicious'> = 
      isAnomaly ? ['stealing', 'loitering', 'suspicious'] : ['normal'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    const actions: Record<string, string> = {
      normal: '正常购物',
      stealing: '鬼鬼祟祟',
      loitering: '四处徘徊',
      suspicious: '东张西望',
    };

    return {
      id: `customer-${Date.now()}-${index}`,
      type,
      x: 10 + Math.random() * 70,
      y: 10 + Math.random() * 60,
      icon: CUSTOMER_ICONS[Math.floor(Math.random() * CUSTOMER_ICONS.length)],
      name: CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)],
      isAnomaly,
      action: actions[type],
    };
  }, []);

  const generateShelfProducts = useCallback((): ShelfProduct[] => {
    return PRODUCT_DATA.map((product, index) => {
      const isAnomaly = Math.random() < 0.25;
      const anomalyTypes: Array<'out_of_stock' | 'expired' | 'price_tag_missing' | 'price_tag_wrong'> = 
        ['out_of_stock', 'expired', 'price_tag_missing', 'price_tag_wrong'];
      const anomalyType = isAnomaly ? anomalyTypes[Math.floor(Math.random() * anomalyTypes.length)] : undefined;

      const baseProduct: ShelfProduct = {
        id: `product-${index}`,
        name: product.name,
        icon: product.icon,
        price: product.price,
        displayedPrice: product.price,
        isOutOfStock: false,
        isExpired: false,
        expirationDate: '2026-12-31',
        hasPriceTag: true,
        priceTagWrong: false,
        isAnomaly: false,
      };

      if (isAnomaly && anomalyType) {
        baseProduct.isAnomaly = true;
        baseProduct.anomalyType = anomalyType;
        
        switch (anomalyType) {
          case 'out_of_stock':
            baseProduct.isOutOfStock = true;
            break;
          case 'expired':
            baseProduct.isExpired = true;
            baseProduct.expirationDate = '2025-01-15';
            break;
          case 'price_tag_missing':
            baseProduct.hasPriceTag = false;
            break;
          case 'price_tag_wrong':
            baseProduct.priceTagWrong = true;
            const wrongPrice = (parseFloat(product.price) * (Math.random() > 0.5 ? 0.5 : 1.5)).toFixed(2);
            baseProduct.displayedPrice = wrongPrice;
            break;
        }
      }

      return baseProduct;
    });
  }, []);

  const generateCashierEvent = useCallback((): CashierEvent => {
    const eventTypes = [
      {
        type: 'price_mismatch' as const,
        title: '⚠️ 价格不符',
        description: '顾客：标签显示5.5元，但扫码是8.5元！',
        buttons: ['手动改价', '按标签价', '请经理处理'],
        correctButton: 1,
      },
      {
        type: 'queue_long' as const,
        title: '⚠️ 排队过长',
        description: '收银台已排队5人，需要加快速度！',
        buttons: ['加速扫描', '呼叫支援', '继续慢慢来'],
        correctButton: 0,
      },
      {
        type: 'customer_urgent' as const,
        title: '⚠️ 顾客催促',
        description: '顾客：快点！我赶时间！',
        buttons: ['道歉并加速', '让他等会儿', '请他换台'],
        correctButton: 0,
      },
      {
        type: 'scan_failed' as const,
        title: '⚠️ 扫码失败',
        description: '条形码无法识别，顾客有些不耐烦了...',
        buttons: ['手动输入', '请顾客换一件', '跳过这个商品'],
        correctButton: 0,
      },
    ];

    const event = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    return {
      id: `event-${Date.now()}-${Math.random()}`,
      ...event,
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
    }, 2500);
  }, []);

  const startGame = useCallback(() => {
    setGamePhase('playing');
    setScore(0);
    setFeedbacks([]);
    setStats({
      score: 0,
      correctClicks: 0,
      wrongClicks: 0,
      missedAnomalies: 0,
      complaints: 0,
      gameTime: 0,
      monitorCorrect: 0,
      monitorWrong: 0,
      monitorMissed: 0,
      cashierCorrect: 0,
      cashierWrong: 0,
      cashierMissed: 0,
      shelfCorrect: 0,
      shelfWrong: 0,
      shelfMissed: 0,
    });
    setRemainingTime(GAME_DURATION);
    setReport(null);
    setCashierEvents([]);
    
    const initialCustomers: Customer[] = [];
    for (let i = 0; i < 6; i++) {
      const isAnomaly = i < 2;
      initialCustomers.push(generateCustomer(isAnomaly, i));
    }
    setCustomers(initialCustomers);
    
    setShelfProducts(generateShelfProducts());
    
    gameStartTimeRef.current = Date.now();
    anomalyIdCounterRef.current = 0;
    feedbackIdCounterRef.current = 0;
  }, [generateCustomer, generateShelfProducts]);

  const endGame = useCallback(() => {
    setGamePhase('ended');
    
    const totalAttempts = stats.correctClicks + stats.wrongClicks;
    const correctRate = totalAttempts > 0 ? (stats.correctClicks / totalAttempts) * 100 : 0;
    
    let grade = 'F';
    if (score >= 600) grade = 'S';
    else if (score >= 450) grade = 'A';
    else if (score >= 300) grade = 'B';
    else if (score >= 150) grade = 'C';
    else if (score >= 50) grade = 'D';

    setReport({
      totalScore: score,
      grade,
      correctRate,
      complaints: stats.complaints,
      totalAttempts,
      details: {
        monitor: { 
          correct: stats.monitorCorrect, 
          wrong: stats.monitorWrong, 
          missed: stats.monitorMissed 
        },
        cashier: { 
          correct: stats.cashierCorrect, 
          wrong: stats.cashierWrong, 
          missed: stats.cashierMissed 
        },
        shelf: { 
          correct: stats.shelfCorrect, 
          wrong: stats.shelfWrong, 
          missed: stats.shelfMissed 
        },
      },
    });
  }, [score, stats]);

  const handleClickCustomer = useCallback((customerId: string) => {
    if (gamePhase !== 'playing') return;

    const customer = customers.find(c => c.id === customerId);
    if (!customer) return;

    if (customer.isAnomaly) {
      const points = customer.type === 'stealing' ? 25 : customer.type === 'loitering' ? 15 : 12;
      setScore(prev => prev + points);
      setStats(prev => ({ 
        ...prev, 
        score: prev.score + points, 
        correctClicks: prev.correctClicks + 1,
        monitorCorrect: prev.monitorCorrect + 1,
      }));
      
      setCustomers(prev => prev.map(c => 
        c.id === customerId 
          ? { ...c, isAnomaly: false, type: 'normal' as const, action: '已处理' }
          : c
      ));
      
      const typeNames: Record<string, string> = {
        stealing: '偷拿商品',
        loitering: '徘徊异常',
        suspicious: '可疑顾客',
      };
      addFeedback('correct', `发现${typeNames[customer.type]}！+${points}分`, points);
    } else {
      const penalty = -8;
      setScore(prev => Math.max(0, prev + penalty));
      setStats(prev => ({ 
        ...prev, 
        score: Math.max(0, prev.score + penalty), 
        wrongClicks: prev.wrongClicks + 1,
        monitorWrong: prev.monitorWrong + 1,
      }));
      addFeedback('wrong', `误判！${customer.name}是正常顾客 -8分`, penalty);
    }
  }, [gamePhase, customers, addFeedback]);

  const handleClickProduct = useCallback((productId: string) => {
    if (gamePhase !== 'playing') return;

    const product = shelfProducts.find(p => p.id === productId);
    if (!product) return;

    if (product.isAnomaly) {
      const anomalyPoints: Record<string, number> = {
        expired: 20,
        out_of_stock: 10,
        price_tag_missing: 8,
        price_tag_wrong: 12,
      };
      const points = product.anomalyType ? anomalyPoints[product.anomalyType] || 10 : 10;
      
      setScore(prev => prev + points);
      setStats(prev => ({ 
        ...prev, 
        score: prev.score + points, 
        correctClicks: prev.correctClicks + 1,
        shelfCorrect: prev.shelfCorrect + 1,
      }));

      setShelfProducts(prev => prev.map(p => 
        p.id === productId 
          ? { ...p, isAnomaly: false, anomalyType: undefined, isOutOfStock: false, isExpired: false, hasPriceTag: true, priceTagWrong: false }
          : p
      ));

      const typeNames: Record<string, string> = {
        expired: '过期商品',
        out_of_stock: '缺货',
        price_tag_missing: '价格标签缺失',
        price_tag_wrong: '价格标签错误',
      };
      addFeedback('correct', `发现${product.name}${typeNames[product.anomalyType || '']}！+${points}分`, points);
    } else {
      const penalty = -5;
      setScore(prev => Math.max(0, prev + penalty));
      setStats(prev => ({ 
        ...prev, 
        score: Math.max(0, prev.score + penalty), 
        wrongClicks: prev.wrongClicks + 1,
        shelfWrong: prev.shelfWrong + 1,
      }));
      addFeedback('wrong', `误判！${product.name}是正常商品 -5分`, penalty);
    }
  }, [gamePhase, shelfProducts, addFeedback]);

  const handleCashierButton = useCallback((eventId: string, buttonIndex: number) => {
    if (gamePhase !== 'playing') return;

    const event = cashierEvents.find(e => e.id === eventId);
    if (!event) return;

    if (buttonIndex === event.correctButton) {
      const points = 15;
      setScore(prev => prev + points);
      setStats(prev => ({ 
        ...prev, 
        score: prev.score + points, 
        correctClicks: prev.correctClicks + 1,
        cashierCorrect: prev.cashierCorrect + 1,
      }));
      addFeedback('correct', `正确处理！+${points}分`, points);
    } else {
      const penalty = -10;
      setScore(prev => Math.max(0, prev + penalty));
      setStats(prev => ({ 
        ...prev, 
        score: Math.max(0, prev.score + penalty), 
        wrongClicks: prev.wrongClicks + 1,
        cashierWrong: prev.cashierWrong + 1,
      }));
      addFeedback('wrong', '处理错误！顾客不满 -10分', penalty);
    }

    setCashierEvents(prev => prev.filter(e => e.id !== eventId));
  }, [gamePhase, cashierEvents, addFeedback]);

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

  // 定期更新顾客和生成异常
  useEffect(() => {
    if (gamePhase !== 'playing') return;

    const updateInterval = setInterval(() => {
      setCustomers(prev => {
        const updated = prev.map(c => ({
          ...c,
          x: Math.max(5, Math.min(85, c.x + (Math.random() - 0.5) * 5)),
          y: Math.max(5, Math.min(75, c.y + (Math.random() - 0.5) * 5)),
        }));

        if (Math.random() < 0.3) {
          if (updated.length > 8) {
            const normalIndex = updated.findIndex(c => !c.isAnomaly);
            if (normalIndex !== -1) {
              return updated.filter((_, i) => i !== normalIndex);
            }
          }
          
          if (updated.length < 10) {
            const hasAnomaly = updated.filter(c => c.isAnomaly).length;
            const shouldBeAnomaly = hasAnomaly < 3 && Math.random() < 0.4;
            return [...updated, generateCustomer(shouldBeAnomaly, updated.length)];
          }
        }

        return updated;
      });
    }, 2000);

    return () => clearInterval(updateInterval);
  }, [gamePhase, generateCustomer]);

  // 定期刷新货架异常
  useEffect(() => {
    if (gamePhase !== 'playing') return;

    const refreshInterval = setInterval(() => {
      setShelfProducts(prev => {
        const anomalyCount = prev.filter(p => p.isAnomaly).length;
        if (anomalyCount < 3) {
          const normalProducts = prev.filter(p => !p.isAnomaly);
          if (normalProducts.length > 0) {
            const targetIndex = Math.floor(Math.random() * normalProducts.length);
            const targetProduct = normalProducts[targetIndex];
            
            const anomalyTypes: Array<'out_of_stock' | 'expired' | 'price_tag_missing' | 'price_tag_wrong'> = 
              ['out_of_stock', 'expired', 'price_tag_missing', 'price_tag_wrong'];
            const anomalyType = anomalyTypes[Math.floor(Math.random() * anomalyTypes.length)];

            return prev.map(p => {
              if (p.id === targetProduct.id) {
                const updated = { ...p, isAnomaly: true, anomalyType };
                switch (anomalyType) {
                  case 'out_of_stock':
                    updated.isOutOfStock = true;
                    break;
                  case 'expired':
                    updated.isExpired = true;
                    updated.expirationDate = '2025-01-15';
                    break;
                  case 'price_tag_missing':
                    updated.hasPriceTag = false;
                    break;
                  case 'price_tag_wrong':
                    updated.priceTagWrong = true;
                    updated.displayedPrice = (parseFloat(p.price) * (Math.random() > 0.5 ? 0.5 : 1.5)).toFixed(2);
                    break;
                }
                return updated;
              }
              return p;
            });
          }
        }
        return prev;
      });
    }, 8000);

    return () => clearInterval(refreshInterval);
  }, [gamePhase]);

  // 收银台事件生成
  useEffect(() => {
    if (gamePhase !== 'playing') return;

    const eventInterval = setInterval(() => {
      setCashierEvents(prev => {
        if (prev.length < 3) {
          return [...prev, generateCashierEvent()];
        }
        return prev;
      });
    }, 6000);

    // 初始事件
    if (cashierEvents.length === 0) {
      setCashierEvents([generateCashierEvent()]);
    }

    return () => clearInterval(eventInterval);
  }, [gamePhase, generateCashierEvent, cashierEvents.length]);

  // 检查超时的收银台事件
  useEffect(() => {
    if (gamePhase !== 'playing') return;

    const checkTimeouts = setInterval(() => {
      setCashierEvents(prev => {
        if (prev.length > 0 && Math.random() < 0.1) {
          const penalty = -15;
          setScore(s => Math.max(0, s + penalty));
          setStats(s => ({ 
            ...s, 
            score: Math.max(0, s.score + penalty),
            missedAnomalies: s.missedAnomalies + 1,
            complaints: s.complaints + 1,
            cashierMissed: s.cashierMissed + 1,
          }));
          addFeedback('missed', `超时未处理！顾客投诉 +1 ${penalty}分`, penalty);
          return prev.slice(1);
        }
        return prev;
      });
    }, 5000);

    return () => clearInterval(checkTimeouts);
  }, [gamePhase, addFeedback]);

  // 检查监控异常超时
  useEffect(() => {
    if (gamePhase !== 'playing') return;

    const checkInterval = setInterval(() => {
      setCustomers(prev => {
        const anomalyCustomers = prev.filter(c => c.isAnomaly);
        if (anomalyCustomers.length > 0 && Math.random() < 0.08) {
          const target = anomalyCustomers[0];
          const penalty = -12;
          setScore(s => Math.max(0, s + penalty));
          setStats(s => ({ 
            ...s, 
            score: Math.max(0, s.score + penalty),
            missedAnomalies: s.missedAnomalies + 1,
            complaints: s.complaints + 1,
            monitorMissed: s.monitorMissed + 1,
          }));
          
          const typeNames: Record<string, string> = {
            stealing: '偷拿商品',
            loitering: '徘徊异常',
            suspicious: '可疑顾客',
          };
          addFeedback('missed', `漏判${typeNames[target.type]}！顾客逃走了 ${penalty}分`, penalty);
          
          return prev.map(c => 
            c.id === target.id 
              ? { ...c, isAnomaly: false, type: 'normal' as const, action: '已逃走' }
              : c
          );
        }
        return prev;
      });
    }, 6000);

    return () => clearInterval(checkInterval);
  }, [gamePhase, addFeedback]);

  return {
    gamePhase,
    score,
    remainingTime,
    feedbacks,
    stats,
    report,
    customers,
    shelfProducts,
    cashierEvents,
    startGame,
    endGame,
    handleClickCustomer,
    handleClickProduct,
    handleCashierButton,
  };
}
