import { ShelfProduct } from '../types';
import styles from './ShelfStatus.module.css';

interface ShelfStatusProps {
  products: ShelfProduct[];
  onProductClick: (id: string) => void;
  disabled: boolean;
}

const SHELF_CATEGORIES = [
  { title: '🥤 饮料区', startIdx: 0, endIdx: 4 },
  { title: '🍪 零食区', startIdx: 4, endIdx: 8 },
  { title: '🧴 日用品区', startIdx: 8, endIdx: 12 },
];

export const ShelfStatus: React.FC<ShelfStatusProps> = ({
  products,
  onProductClick,
  disabled,
}) => {
  const handleClick = (productId: string) => {
    if (disabled) return;
    onProductClick(productId);
  };

  const anomalyCount = products.filter(p => p.isAnomaly).length;
  const normalCount = products.length - anomalyCount;

  const getProductStatus = (product: ShelfProduct) => {
    const issues: string[] = [];
    if (product.isExpired) issues.push('过期');
    if (product.isOutOfStock) issues.push('缺货');
    if (!product.hasPriceTag) issues.push('无标签');
    if (product.priceTagWrong) issues.push('价标错');
    return issues;
  };

  const renderProductCard = (product: ShelfProduct) => {
    const issues = getProductStatus(product);
    const hasAnomaly = product.isAnomaly;

    return (
      <div
        key={product.id}
        className={`${styles.productCard} ${hasAnomaly ? styles.hasAnomaly : ''} ${!hasAnomaly && anomalyCount > 0 ? styles.faded : ''}`}
        onClick={() => handleClick(product.id)}
      >
        <div className={styles.hoverInfo}>
          {product.name} | 实际价: ￥{product.price}
        </div>
        
        {product.isOutOfStock && (
          <div className={styles.outOfStock}>
            <span className={styles.outOfStockIcon}>❌</span>
            <span className={styles.outOfStockText}>缺货</span>
          </div>
        )}
        
        {hasAnomaly && !product.isOutOfStock && (
          <div className={styles.anomalyBadge}>!</div>
        )}
        
        <span className={styles.productIcon}>{product.icon}</span>
        <span className={styles.productName}>{product.name}</span>
        
        <div className={styles.priceTag}>
          {product.hasPriceTag ? (
            <span className={`${styles.priceValue} ${product.priceTagWrong ? styles.wrong : ''}`}>
              ￥{product.displayedPrice}
              {product.priceTagWrong && <span style={{ fontSize: '8px', marginLeft: '2px' }}>(错)</span>}
            </span>
          ) : (
            <span className={`${styles.priceValue} ${styles.missing}`}>
              ￥???
            </span>
          )}
          
          {!product.isOutOfStock && (
            <span className={`${styles.expirationDate} ${product.isExpired ? styles.expired : styles.normal}`}>
              {product.isExpired ? '⚠️ ' : ''}{product.expirationDate}
            </span>
          )}
        </div>
        
        {hasAnomaly && issues.length > 0 && (
          <div className={styles.anomalyType}>
            {issues.join(' | ')}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.title}>📦 货架检查</div>
        <div className={styles.hintText}>仔细检查商品状态</div>
      </div>
      
      <div className={styles.shelfContainer}>
        {SHELF_CATEGORIES.map((category, idx) => (
          <div key={idx} className={styles.shelfSection}>
            <div className={styles.shelfTitle}>
              <span className={styles.shelfTitleText}>{category.title}</span>
            </div>
            <div className={styles.productGrid}>
              {products.slice(category.startIdx, category.endIdx).map(product => 
                renderProductCard(product)
              )}
            </div>
          </div>
        ))}
        
        {anomalyCount === 0 && (
          <div className={styles.noAnomalyHint}>
            <span className={styles.hintIcon}>✅</span>
            <span>所有商品状态正常</span>
            <span className={styles.tipText}>
              提示：注意查看过期日期、价格标签和库存状态
            </span>
          </div>
        )}
      </div>
      
      <div className={styles.statsBar}>
        <div className={styles.stat}>
          <span className={styles.statIcon}>📦</span>
          <span>商品: <span className={styles.statValue}>{products.length}</span></span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statIcon}>⚠️</span>
          <span>异常: <span className={`${styles.statValue} ${anomalyCount > 0 ? styles.bad : ''}`}>{anomalyCount}</span></span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statIcon}>✅</span>
          <span>正常: <span className={styles.statValue}>{normalCount}</span></span>
        </div>
      </div>
    </div>
  );
};
