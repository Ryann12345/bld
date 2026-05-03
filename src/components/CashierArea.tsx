import { CashierEvent } from '../types';
import styles from './CashierArea.module.css';

interface CashierAreaProps {
  events: CashierEvent[];
  onButtonClick: (eventId: string, buttonIndex: number) => void;
  disabled: boolean;
}

const QUEUE_CUSTOMERS = ['👨', '👩', '🧑', '👴', '👵'];

const CURRENT_ITEMS = [
  { name: '可口可乐', price: '3.50' },
  { name: '康师傅泡面', price: '5.50' },
  { name: '绿箭口香糖', price: '3.00' },
];

export const CashierArea: React.FC<CashierAreaProps> = ({
  events,
  onButtonClick,
  disabled,
}) => {
  const queueLength = Math.min(events.length + 2, 5);
  
  const getEventUrgency = (event: CashierEvent) => {
    return event.type === 'customer_urgent' || event.type === 'scan_failed';
  };

  const handleClick = (eventId: string, buttonIndex: number) => {
    if (disabled) return;
    onButtonClick(eventId, buttonIndex);
  };

  const totalPrice = CURRENT_ITEMS.reduce((sum, item) => sum + parseFloat(item.price), 0).toFixed(2);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.title}>💳 收银台 #01</div>
        <div className={styles.queueInfo}>
          <span className={styles.queueIcon}>👥</span>
          <span className={styles.queueCount}>排队: {queueLength}人</span>
        </div>
      </div>
      
      <div className={styles.mainArea}>
        <div className={styles.registerDisplay}>
          <div className={styles.registerHeader}>
            <div className={styles.registerName}>POS 收银系统</div>
            <div className={styles.registerStatus}>
              <span className={styles.statusDot}></span>
              <span>交易中</span>
            </div>
          </div>
          
          <div className={styles.screenArea}>
            <div className={styles.screenLines}>
              {CURRENT_ITEMS.map((item, idx) => (
                <div key={idx} className={styles.screenLine}>
                  <span className={styles.screenLineName}>{item.name}</span>
                  <span className={styles.screenLinePrice}>￥{item.price}</span>
                </div>
              ))}
            </div>
            <div className={styles.screenTotal}>
              <span>总计:</span>
              <span>￥{totalPrice}</span>
            </div>
          </div>
          
          <div className={styles.queueDisplay}>
            {QUEUE_CUSTOMERS.slice(0, queueLength).map((icon, idx) => (
              <div key={idx} className={styles.customerInQueue}>
                <span 
                  className={`${styles.queueCustomerIcon} ${idx === 0 && events.length > 0 ? styles.impatient : ''}`}
                >
                  {icon}
                </span>
                <span className={styles.queueNumber}>#{idx + 1}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className={styles.eventsContainer}>
          {events.length === 0 ? (
            <div className={styles.noEvents}>
              <span className={styles.noEventsIcon}>😊</span>
              <span>暂无紧急事件</span>
              <span style={{ fontSize: '11px', color: '#4a6a4a' }}>收银台运行正常</span>
            </div>
          ) : (
            events.map((event) => (
              <div 
                key={event.id} 
                className={`${styles.eventCard} ${getEventUrgency(event) ? styles.urgent : ''}`}
              >
                <div className={styles.eventHeader}>
                  <span className={styles.eventIcon}>
                    {event.type === 'price_mismatch' && '💰'}
                    {event.type === 'queue_long' && '👥'}
                    {event.type === 'customer_urgent' && '😤'}
                    {event.type === 'scan_failed' && '📵'}
                  </span>
                  <span className={styles.eventTitle}>{event.title}</span>
                </div>
                <div className={styles.eventDesc}>{event.description}</div>
                <div className={styles.eventButtons}>
                  {event.buttons.map((button, idx) => (
                    <button
                      key={idx}
                      className={styles.eventButton}
                      onClick={() => handleClick(event.id, idx)}
                    >
                      {button}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      <div className={styles.statsBar}>
        <div className={styles.stat}>
          <span className={styles.statIcon}>📋</span>
          <span>待处理: <span className={`${styles.statValue} ${events.length > 1 ? styles.bad : ''}`}>{events.length}</span></span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statIcon}>⚠️</span>
          <span>紧急: <span className={`${styles.statValue} ${events.filter(e => getEventUrgency(e)).length > 0 ? styles.bad : ''}`}>
            {events.filter(e => getEventUrgency(e)).length}
          </span></span>
        </div>
      </div>
    </div>
  );
};
