import React from 'react';
import { Anomaly } from '../types';
import styles from './ShelfStatus.module.css';

interface ShelfStatusProps {
  anomalies: Anomaly[];
  onAnomalyClick: (id: string) => void;
  onWrongClick: () => void;
  disabled: boolean;
}

const SHELF_DATA = [
  { id: 0, name: '零食区', products: [
    { icon: '🍪', name: '饼干', price: '8.5' },
    { icon: '🍫', name: '巧克力', price: '12.0' },
    { icon: '🍬', name: '糖果', price: '5.0' },
    { icon: '🥜', name: '花生', price: '6.5' },
  ]},
  { id: 1, name: '饮料区', products: [
    { icon: '🥤', name: '可乐', price: '3.5' },
    { icon: '🧃', name: '果汁', price: '5.0' },
    { icon: '☕', name: '咖啡', price: '8.0' },
    { icon: '💧', name: '矿泉水', price: '2.0' },
  ]},
  { id: 2, name: '日用品区', products: [
    { icon: '🧴', name: '洗发水', price: '25.0' },
    { icon: '🪥', name: '牙膏', price: '12.0' },
    { icon: '🧻', name: '纸巾', price: '8.0' },
    { icon: '🧼', name: '香皂', price: '5.5' },
  ]},
];

export const ShelfStatus: React.FC<ShelfStatusProps> = ({
  anomalies,
  onAnomalyClick,
  onWrongClick,
  disabled,
}) => {
  const getTimeRemainingPercent = (anomaly: Anomaly) => {
    const elapsed = Date.now() - anomaly.createdAt;
    const remaining = Math.max(0, (anomaly.timeLimit - elapsed) / anomaly.timeLimit);
    return remaining * 100;
  };

  const getShelfAnomaly = (shelfId: number) => {
    const shelfAnomalies = anomalies.filter(a => 
      (a.type === 'expired' && shelfId === 0) ||
      (a.type === 'out_of_stock' && shelfId === 1) ||
      (a.type === 'price_tag_missing' && shelfId === 2)
    );
    return shelfAnomalies.length > 0 ? shelfAnomalies[0] : null;
  };

  const handleShelfClick = (e: React.MouseEvent, shelfId: number) => {
    if (disabled) return;
    e.stopPropagation();
    
    const anomaly = getShelfAnomaly(shelfId);
    if (anomaly) {
      onAnomalyClick(anomaly.id);
    } else {
      onWrongClick();
    }
  };

  const getStatusForShelf = (shelfId: number) => {
    const anomaly = getShelfAnomaly(shelfId);
    if (anomaly) {
      switch (anomaly.type) {
        case 'expired': return { text: '过期!', class: styles.statusDanger };
        case 'out_of_stock': return { text: '缺货', class: styles.statusWarning };
        case 'price_tag_missing': return { text: '无标签', class: styles.statusWarning };
      }
    }
    return { text: '正常', class: styles.statusGood };
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.title}>📦 货架状态</div>
      </div>
      
      <div className={styles.shelfGrid}>
        {SHELF_DATA.map((shelf) => {
          const anomaly = getShelfAnomaly(shelf.id);
          const status = getStatusForShelf(shelf.id);

          return (
            <div
              key={shelf.id}
              className={styles.shelfRow}
              onClick={(e) => handleShelfClick(e, shelf.id)}
            >
              <div className={styles.shelfHeader}>
                <div className={styles.shelfName}>{shelf.name}</div>
                <div className={styles.shelfStatus}>
                  <span className={status.class}>● {status.text}</span>
                </div>
              </div>
              
              <div className={styles.products}>
                {shelf.products.map((product, idx) => {
                  const isExpired = anomaly?.type === 'expired' && idx === 1;
                  const isOutOfStock = anomaly?.type === 'out_of_stock' && idx === 2;
                  const noPrice = anomaly?.type === 'price_tag_missing' && idx === 0;

                  let productClass = styles.productItem;
                  if (isExpired) productClass += ` ${styles.productExpired}`;
                  if (isOutOfStock) productClass += ` ${styles.productEmpty}`;
                  if (noPrice) productClass += ` ${styles.productNoPrice}`;

                  return (
                    <div key={idx} className={productClass}>
                      <span className={`${styles.productIcon} ${isOutOfStock ? styles.productEmptyIcon : ''}`}>
                        {isOutOfStock ? '❌' : product.icon}
                      </span>
                      <span className={styles.productName}>
                        {isOutOfStock ? '缺货' : product.name}
                      </span>
                      <span className={styles.productPrice}>
                        {noPrice ? '???' : `￥${product.price}`}
                      </span>
                    </div>
                  );
                })}
              </div>

              {anomaly && (
                <>
                  <div className={styles.warningLabel}>
                    ⚠️ {anomaly.title}
                  </div>
                  <div className={styles.anomalyOverlay}>
                    <div className={styles.anomalyText}>
                      {anomaly.title}
                    </div>
                    <div className={styles.anomalySub}>
                      点击处理 (+{anomaly.points}分)
                    </div>
                  </div>
                  <div className={styles.timerBar}>
                    <div
                      className={styles.timerProgress}
                      style={{ width: `${getTimeRemainingPercent(anomaly)}%` }}
                    />
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
      
      {anomalies.length === 0 && (
        <div className={styles.noIssues}>
          ✅ 所有货架状态正常
        </div>
      )}
    </div>
  );
};
