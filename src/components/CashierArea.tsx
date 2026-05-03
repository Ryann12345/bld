import React from 'react';
import { Anomaly } from '../types';
import styles from './CashierArea.module.css';

interface CashierAreaProps {
  anomalies: Anomaly[];
  onAnomalyClick: (id: string) => void;
  onWrongClick: () => void;
  disabled: boolean;
}

export const CashierArea: React.FC<CashierAreaProps> = ({
  anomalies,
  onAnomalyClick,
  onWrongClick,
  disabled,
}) => {
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'price_mismatch': return '💰❌';
      case 'queue': return '👥👥👥';
      case 'customer_urgent': return '😤⏰';
      default: return '⚠️';
    }
  };

  const getTimeRemainingPercent = (anomaly: Anomaly) => {
    const elapsed = Date.now() - anomaly.createdAt;
    const remaining = Math.max(0, (anomaly.timeLimit - elapsed) / anomaly.timeLimit);
    return remaining * 100;
  };

  const handleAreaClick = (e: React.MouseEvent, anomaly: Anomaly | null) => {
    if (disabled) return;
    e.stopPropagation();
    if (anomaly) {
      onAnomalyClick(anomaly.id);
    } else {
      onWrongClick();
    }
  };

  const queueCount = anomalies.filter(a => a.type === 'queue').length * 2 + 1;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.title}>💳 收银台</div>
        <div className={styles.queueCount}>排队: {queueCount}人</div>
      </div>
      
      <div className={styles.cashierDisplay}>
        <div 
          className={styles.registerArea}
          onClick={(e) => handleAreaClick(e, anomalies.length > 0 ? anomalies[0] : null)}
        >
          <div className={styles.registerHeader}>
            <div className={styles.registerTitle}>收银机 #01</div>
            <div className={styles.registerStatus}>● 在线</div>
          </div>
          
          <div className={styles.screenDisplay}>
            <div className={styles.screenLine}>矿泉水 x1 ￥2.00</div>
            <div className={styles.screenLine}>方便面 x1 ￥5.00</div>
            <div className={styles.screenLine}>火腿肠 x2 ￥4.00</div>
            <div className={styles.screenTotal}>总计: ￥11.00</div>
          </div>

          <div className={styles.customerQueue}>
            {[0, 1, 2].map((i) => (
              <span 
                key={i} 
                className={`${styles.customerIcon} ${i < queueCount ? styles.active : ''}`}
              >
                {['👨', '👩', '🧑'][i]}
              </span>
            ))}
          </div>
        </div>

        {anomalies.length > 0 ? (
          anomalies.slice(0, 1).map((anomaly) => (
            <div
              key={anomaly.id}
              className={styles.eventPopup}
              onClick={(e) => handleAreaClick(e, anomaly)}
            >
              <div className={styles.eventIcon}>
                {getEventIcon(anomaly.type)}
              </div>
              <div className={styles.eventTitle}>
                {anomaly.title}
              </div>
              <div className={styles.eventDesc}>
                {anomaly.description}
              </div>
              <div className={styles.clickHint}>
                点击处理!
              </div>
              <div className={styles.eventTimer}>
                <div
                  className={styles.eventTimerProgress}
                  style={{ width: `${getTimeRemainingPercent(anomaly)}%` }}
                />
              </div>
            </div>
          ))
        ) : (
          <div className={styles.noEvents}>
            暂无收银台事件...
          </div>
        )}
      </div>
    </div>
  );
};
