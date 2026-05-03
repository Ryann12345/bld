import React from 'react';
import { NightReport as NightReportType } from '../types';
import styles from './NightReport.module.css';

interface NightReportProps {
  report: NightReportType;
  onRestart: () => void;
}

export const NightReport: React.FC<NightReportProps> = ({ report, onRestart }) => {
  const getGradeClass = (grade: string) => {
    switch (grade) {
      case 'S': return styles.gradeS;
      case 'A': return styles.gradeA;
      case 'B': return styles.gradeB;
      case 'C': return styles.gradeC;
      case 'D': return styles.gradeD;
      case 'F': return styles.gradeF;
      default: return styles.gradeF;
    }
  };

  const getGradeComment = (grade: string) => {
    switch (grade) {
      case 'S': return '完美！你是最优秀的夜班管理员！';
      case 'A': return '优秀！夜班工作处理得非常好！';
      case 'B': return '良好！继续努力提高反应速度。';
      case 'C': return '合格！需要加强对异常的敏感度。';
      case 'D': return '勉强！夜班管理有待改进。';
      case 'F': return '不合格！投诉太多了，需要重新培训。';
      default: return '';
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>📋 夜班报告</h1>
          <p className={styles.subtitle}>工作结束，这是你的表现报告</p>
        </div>
        
        <div className={styles.gradeSection}>
          <div className={styles.scoreDisplay}>{report.totalScore}</div>
          <div className={styles.scoreLabel}>总得分</div>
          <div className={`${styles.gradeDisplay} ${getGradeClass(report.grade)}`}>
            {report.grade}
          </div>
          <p style={{ color: '#888', fontSize: '13px', marginTop: '10px' }}>
            {getGradeComment(report.grade)}
          </p>
        </div>
        
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.statValueGood}`}>
              {Math.round(report.correctRate)}%
            </div>
            <div className={styles.statLabel}>正确率</div>
          </div>
          
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.statValueBad}`}>
              {report.complaints}
            </div>
            <div className={styles.statLabel}>投诉数</div>
          </div>
          
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.statValueNeutral}`}>
              {report.details.monitor.correct}
            </div>
            <div className={styles.statLabel}>正确处理</div>
          </div>
          
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.statValueBad}`}>
              {report.details.monitor.wrong}
            </div>
            <div className={styles.statLabel}>误判次数</div>
          </div>
        </div>
        
        <div className={styles.detailsSection}>
          <div className={styles.detailsTitle}>📊 各区域表现</div>
          <div className={styles.areaDetails}>
            <div className={styles.areaDetail}>
              <div className={styles.areaHeader}>
                <span className={styles.areaIcon}>📹</span>
                <span className={styles.areaName}>监控屏</span>
              </div>
              <div className={styles.areaStats}>
                <div className={styles.areaStat}>
                  <span className={styles.areaStatLabel}>正确</span>
                  <span className={`${styles.areaStatValue} ${styles.good}`}>
                    {report.details.monitor.correct}
                  </span>
                </div>
                <div className={styles.areaStat}>
                  <span className={styles.areaStatLabel}>误判</span>
                  <span className={`${styles.areaStatValue} ${styles.bad}`}>
                    {report.details.monitor.wrong}
                  </span>
                </div>
                <div className={styles.areaStat}>
                  <span className={styles.areaStatLabel}>漏判</span>
                  <span className={`${styles.areaStatValue} ${styles.bad}`}>
                    {report.details.monitor.missed}
                  </span>
                </div>
              </div>
            </div>
            
            <div className={styles.areaDetail}>
              <div className={styles.areaHeader}>
                <span className={styles.areaIcon}>💳</span>
                <span className={styles.areaName}>收银台</span>
              </div>
              <div className={styles.areaStats}>
                <div className={styles.areaStat}>
                  <span className={styles.areaStatLabel}>正确</span>
                  <span className={`${styles.areaStatValue} ${styles.good}`}>
                    {report.details.cashier.correct}
                  </span>
                </div>
                <div className={styles.areaStat}>
                  <span className={styles.areaStatLabel}>误判</span>
                  <span className={`${styles.areaStatValue} ${styles.bad}`}>
                    {report.details.cashier.wrong}
                  </span>
                </div>
                <div className={styles.areaStat}>
                  <span className={styles.areaStatLabel}>漏判</span>
                  <span className={`${styles.areaStatValue} ${styles.bad}`}>
                    {report.details.cashier.missed}
                  </span>
                </div>
              </div>
            </div>
            
            <div className={styles.areaDetail}>
              <div className={styles.areaHeader}>
                <span className={styles.areaIcon}>📦</span>
                <span className={styles.areaName}>货架</span>
              </div>
              <div className={styles.areaStats}>
                <div className={styles.areaStat}>
                  <span className={styles.areaStatLabel}>正确</span>
                  <span className={`${styles.areaStatValue} ${styles.good}`}>
                    {report.details.shelf.correct}
                  </span>
                </div>
                <div className={styles.areaStat}>
                  <span className={styles.areaStatLabel}>误判</span>
                  <span className={`${styles.areaStatValue} ${styles.bad}`}>
                    {report.details.shelf.wrong}
                  </span>
                </div>
                <div className={styles.areaStat}>
                  <span className={styles.areaStatLabel}>漏判</span>
                  <span className={`${styles.areaStatValue} ${styles.bad}`}>
                    {report.details.shelf.missed}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className={styles.buttons}>
          <button 
            className={`${styles.button} ${styles.primaryButton}`}
            onClick={onRestart}
          >
            🔄 再来一次
          </button>
        </div>
      </div>
    </div>
  );
};
