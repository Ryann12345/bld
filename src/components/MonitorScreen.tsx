import { useEffect, useState } from 'react';
import { Customer } from '../types';
import styles from './MonitorScreen.module.css';

interface MonitorScreenProps {
  customers: Customer[];
  onCustomerClick: (id: string) => void;
  disabled: boolean;
}

const DECOR_PRODUCTS = ['🍫', '🥤', '🍪', '🧴', '🪥', '🧻'];

export const MonitorScreen: React.FC<MonitorScreenProps> = ({
  customers,
  onCustomerClick,
  disabled,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', { hour12: false });
  };

  const anomalyCount = customers.filter(c => c.isAnomaly).length;
  const normalCount = customers.length - anomalyCount;

  const handleClick = (customerId: string) => {
    if (disabled) return;
    onCustomerClick(customerId);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.title}>📹 监控画面 - 店内全景</div>
        <div className={styles.status}>
          <span className={styles.recordingDot}></span>
          <span>REC ● LIVE</span>
        </div>
      </div>
      
      <div className={styles.cameraView}>
        <div className={styles.storeBackground}>
          <div className={styles.storeElements}>
            <div className={styles.shelfDecor}>
              {[0, 1, 2].map((row) => (
                <div key={row} className={styles.shelfRow}>
                  {DECOR_PRODUCTS.slice(row * 2, row * 2 + 2).map((icon, i) => (
                    <span key={i} className={styles.productIcon}>{icon}</span>
                  ))}
                </div>
              ))}
            </div>
            
            <div className={styles.entrance}>
              <span className={styles.entranceIcon}>🚪</span>
            </div>
            
            <div className={styles.floor}></div>
          </div>
        </div>
        
        {customers.map((customer) => (
          <div
            key={customer.id}
            className={`${styles.customer} ${customer.isAnomaly ? styles.anomalyCustomer : ''}`}
            style={{
              left: `${customer.x}%`,
              top: `${customer.y}%`,
            }}
            onClick={() => handleClick(customer.id)}
          >
            <div className={styles.customerBubble}>
              {customer.isAnomaly && (
                <div className={styles.anomalyIndicator}></div>
              )}
              <span className={styles.customerName}>{customer.name}</span>
              <span className={styles.customerIcon}>{customer.icon}</span>
              <span className={styles.actionLabel}>{customer.action}</span>
            </div>
          </div>
        ))}
        
        <div className={styles.timeOverlay}>
          {formatTime(currentTime)}
        </div>
        
        <div className={styles.cameraLabelOverlay}>
          CAM-01 店内全景
        </div>
        
        {anomalyCount > 0 && (
          <div className={styles.hint}>
            🔍 找出行为异常的顾客！
          </div>
        )}
        
        <div className={styles.scanlines}></div>
      </div>
      
      <div className={styles.statsBar}>
        <div className={styles.statItem}>
          <span className={styles.statIcon}>👥</span>
          <span>店内人数: <span className={styles.statValue}>{customers.length}</span></span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statIcon}>⚠️</span>
          <span>可疑人员: <span className={`${styles.statValue} ${anomalyCount > 0 ? styles.bad : ''}`}>{anomalyCount}</span></span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statIcon}>✅</span>
          <span>正常顾客: <span className={styles.statValue}>{normalCount}</span></span>
        </div>
      </div>
    </div>
  );
};
