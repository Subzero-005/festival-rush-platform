import React from 'react';

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  return (
    <div style={styles.item}>
      <div style={styles.info}>
        <h4 style={styles.name}>{item.productName}</h4>
        <p style={styles.price}>${parseFloat(item.productPrice).toFixed(2)} each</p>
      </div>
      <div style={styles.controls}>
        <button
          style={styles.qtyBtn}
          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
        >
          −
        </button>
        <span style={styles.qty}>{item.quantity}</span>
        <button
          style={styles.qtyBtn}
          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
        >
          +
        </button>
      </div>
      <div style={styles.subtotal}>
        ${(parseFloat(item.productPrice) * item.quantity).toFixed(2)}
      </div>
      <button style={styles.removeBtn} onClick={() => onRemove(item.id)}>
        🗑️
      </button>
    </div>
  );
};

const styles = {
  item: {
    display: 'flex',
    alignItems: 'center',
    padding: '16px',
    borderBottom: '1px solid #eee',
    gap: '16px',
    flexWrap: 'wrap',
  },
  info: {
    flex: 1,
    minWidth: '150px',
  },
  name: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: '4px',
  },
  price: {
    color: '#888',
    fontSize: '0.9rem',
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  qtyBtn: {
    width: '32px',
    height: '32px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1.1rem',
    backgroundColor: '#f5f5f5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qty: {
    minWidth: '30px',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: '1rem',
  },
  subtotal: {
    fontWeight: '700',
    color: '#e44d26',
    fontSize: '1rem',
    minWidth: '70px',
    textAlign: 'right',
  },
  removeBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1.2rem',
    padding: '4px',
  },
};

export default CartItem;
