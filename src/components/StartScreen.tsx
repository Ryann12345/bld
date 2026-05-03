import React from 'react';
import styles from './StartScreen.module.css';

interface StartScreenProps {
  onStart: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.icon}>🏪</div>
        <h1 className={styles.title}>便利店夜班找茬</h1>
        <p className={styles.subtitle}>夜班管理员，准备好迎接挑战了吗？</p>
        
        <div className={styles.rulesSection}>
          <h2 className={styles.rulesTitle}>📋 游戏规则</h2>
          
          <div className={styles.ruleItem}>
            <span className={styles.ruleIcon}>✅</span>
            <span>
              在三个区域找出异常并点击处理：<span className={styles.highlight}>正确点击加分</span>
            </span>
          </div>
          
          <div className={styles.ruleItem}>
            <span className={styles.ruleIcon}>❌</span>
            <span>
              点击没有异常的区域会<span className={styles.danger}>误判扣分 (-5分)</span>
            </span>
          </div>
          
          <div className={styles.ruleItem}>
            <span className={styles.ruleIcon}>⏰</span>
            <span>
              超时未处理的异常会<span className={styles.danger}>触发投诉</span>并扣分
            </span>
          </div>
          
          <div className={styles.ruleItem}>
            <span className={styles.ruleIcon}>🎯</span>
            <span>
              游戏时长<span className={styles.highlight}>3分钟</span>，结束后生成夜班报告
            </span>
          </div>
        </div>
        
        <div className={styles.areaSection}>
          <div className={styles.areaCard}>
            <div className={styles.areaIcon}>📹</div>
            <div className={styles.areaName}>监控屏</div>
            <div className={styles.areaDesc}>可疑顾客、偷拿商品、可疑动作</div>
          </div>
          
          <div className={styles.areaCard}>
            <div className={styles.areaIcon}>💳</div>
            <div className={styles.areaName}>收银台</div>
            <div className={styles.areaDesc}>价格错误、排队、顾客催促</div>
          </div>
          
          <div className={styles.areaCard}>
            <div className={styles.areaIcon}>📦</div>
            <div className={styles.areaName}>货架状态</div>
            <div className={styles.areaDesc}>过期商品、缺货、价格标签</div>
          </div>
        </div>
        
        <button className={styles.startButton} onClick={onStart}>
          🎮 开始夜班
        </button>
        
        <p className={styles.footer}>
          点击闪烁的异常即可处理，注意时间限制！
        </p>
      </div>
    </div>
  );
};
