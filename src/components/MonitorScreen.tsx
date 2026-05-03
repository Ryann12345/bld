import React, { useEffect, useState } from 'react';
import { Anomaly } from '../types';
import styles from './MonitorScreen.module.css';

interface MonitorScreenProps {
  anomalies: Anomaly[];
  onAnomalyClick: (id: string) => void;
  onWrongClick: () => void;
  disabled: boolean;
}

const CAMERA_NAMES = ['入口', '零食区', '饮料区', '收银区'];
const CAMERA_ICONS = ['🚪', '🍫', '🥤', '💳'];

export const MonitorScreen: React.FC<MonitorScreenProps> = ({
  anomalies,
  onAnomalyClick,
  onWrongClick,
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

  const getAnomalyIcon = (type: string) => {
    switch (type) {
      case 'suspicious_customer': return '👤';
      case 'stealing': return '🛒💨';
      case 'suspicious_action': return '🔍';
      default: return '⚠️';
    }
  };

  const getCameraAnomalies = (cameraIndex: number) => {
    const startIdx = cameraIndex * Math.ceil(anomalies.length / 4);
    if (startIdx < anomalies.length) {
      return [anomalies[startIdx + (cameraIndex % (anomalies.length - startIdx))]];
    }
    return [];
  };

  const handleCameraClick = (_e: React.MouseEvent, anomaly: Anomaly | null) => {
    if (disabled) return;
    if (anomaly) {
      onAnomalyClick(anomaly.id);
    } else {
      onWrongClick();
    }
  };

  const getTimeRemainingPercent = (anomaly: Anomaly) => {
    const elapsed = Date.now() - anomaly.createdAt;
    const remaining = Math.max(0, (anomaly.timeLimit - elapsed) / anomaly.timeLimit);
    return remaining * 100;
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.title}>📹 监控屏</div>
        <div className={styles.status}>
          <span className={styles.recordingDot}></span>
          <span>REC</span>
        </div>
      </div>
      
      <div className={styles.screenGrid}>
        {CAMERA_NAMES.map((name, index) => {
          const cameraAnomalies = getCameraAnomalies(index);
          const anomaly = cameraAnomalies.length > 0 ? cameraAnomalies[0] : null;

          return (
            <div
              key={name}
              className={styles.cameraFeed}
              onClick={(e) => handleCameraClick(e, anomaly)}
            >
              <div className={styles.cameraLabel}>
                CAM-{String(index + 1).padStart(2, '0')} {name}
              </div>
              <div className={styles.cameraOverlay}>
                <div className={styles.timeDisplay}>
                  {formatTime(currentTime)}
                </div>
              </div>
              
              {anomaly ? (
                <>
                  <div className={styles.anomalyContainer}>
                    <div className={styles.anomalyIcon}>
                      {getAnomalyIcon(anomaly.type)}
                    </div>
                    <div className={styles.anomalyInfo}>
                      {anomaly.title}
                    </div>
                  </div>
                  <div className={styles.timerBar}>
                    <div
                      className={styles.timerProgress}
                      style={{ width: `${getTimeRemainingPercent(anomaly)}%` }}
                    />
                  </div>
                </>
              ) : (
                <div className={styles.normalContent}>
                  {CAMERA_ICONS[index]}
                </div>
              )}
              
              <div className={styles.scanlines}></div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
