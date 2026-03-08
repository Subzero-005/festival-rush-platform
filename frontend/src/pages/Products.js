import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI } from '../services/api';
import ProductCard from '../components/ProductCard';

const CATEGORIES = ['Electronics', 'Clothing', 'Footwear', 'Home & Kitchen', 'Books', 'Toys', 'Sports', 'Beauty', 'Grocery'];

const Products = () => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await productAPI.getAll({ search, category, sort, page, limit: 12 });
        setProducts(res.data.products);
        setPagination(res.data.pagination);
      } catch (err) {
        console.error('Failed to fetch products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [search, category, sort, page]);

  const updateParam = (key, value) => {
    const params = Object.fromEntries(searchParams);
    if (value) {
      params[key] = value;
    } else {
      delete params[key];
    }
    params.page = '1';
    setSearchParams(params);
  };

  return (
    <div>
      <h1 className="page-title">All Products</h1>

      {/* Filters */}
      <div style={styles.filters}>
        <input
          type="text"
          placeholder="🔍 Search products..."
          value={search}
          onChange={(e) => updateParam('search', e.target.value)}
          style={styles.searchInput}
        />
        <select value={category} onChange={(e) => updateParam('category', e.target.value)} style={styles.select}>
          <option value="">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => updateParam('sort', e.target.value)} style={styles.select}>
          <option value="newest">Newest First</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* Results */}
      {loading ? (
        <div className="loading">Loading products...</div>
      ) : products.length === 0 ? (
        <div style={styles.empty}>No products found. Try different filters.</div>
      ) : (
        <>
          <p style={styles.count}>{pagination.total} products found</p>
          <div className="products-grid">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div style={styles.pagination}>
              <button
                style={styles.pageBtn}
                disabled={page === 1}
                onClick={() => updateParam('page', page - 1)}
              >
                ← Prev
              </button>
              <span style={styles.pageInfo}>Page {page} of {pagination.pages}</span>
              <button
                style={styles.pageBtn}
                disabled={page === pagination.pages}
                onClick={() => updateParam('page', page + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

const styles = {
  filters: {
    display: 'flex',
    gap: '12px',
    marginBottom: '24px',
    flexWrap: 'wrap',
  },
  searchInput: {
    flex: 1,
    minWidth: '200px',
    padding: '10px 14px',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '0.95rem',
  },
  select: {
    padding: '10px 14px',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '0.95rem',
    backgroundColor: '#fff',
    cursor: 'pointer',
  },
  count: { color: '#666', marginBottom: '16px', fontSize: '0.9rem' },
  empty: {
    textAlign: 'center',
    padding: '60px',
    backgroundColor: '#fff',
    borderRadius: '8px',
    color: '#666',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '20px',
    marginTop: '40px',
  },
  pageBtn: {
    padding: '10px 20px',
    backgroundColor: '#e44d26',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  pageInfo: { color: '#666', fontWeight: '500' },
};

export default Products;
