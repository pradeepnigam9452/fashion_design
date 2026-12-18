import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import api from '../services/api';
import ProductGrid from '../components/ProductGrid';
import SearchBar from '../components/SearchBar';

const PRICE_RANGES = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under ₹50,000', min: '', max: '50000' },
  { label: '₹50,000 – ₹1,00,000', min: '50000', max: '100000' },
  { label: 'Above ₹1,00,000', min: '100000', max: '' },
];

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const selectedCategory = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'newest';
  const search = searchParams.get('search') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const page = Number(searchParams.get('page') || 1);

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      if (sort) params.set('sort', sort);
      if (search) params.set('search', search);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      params.set('page', String(page));
      params.set('limit', '9');

      const { data } = await api.get(`/products?${params.toString()}`);
      setProducts(data.products || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, sort, search, minPrice, maxPrice, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateFilter = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (!v || v === 'all') next.delete(k);
      else next.set(k, v);
    });
    if (!('page' in updates)) next.delete('page');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const activeCategoryName =
    selectedCategory === 'all'
      ? 'All Atelier Pieces'
      : categories.find((c) => c.slug === selectedCategory)?.name || 'Collection';

  return (
    <div className="py-14 sm:py-20 bg-maison-bg">
      <div className="maison-container">
        {/* Editorial Shop Header */}
        <div className="border-b border-maison-beige pb-10 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="maison-eyebrow mb-2">MAISON Ready-to-Wear &amp; Couture</p>
            <h1 className="maison-heading-lg text-maison-dark">{activeCategoryName}</h1>
            <p className="text-sm text-maison-taupe mt-2">
              Showing {products.length} of {pagination.total} curated pieces
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <SearchBar
              value={searchInput}
              onChange={setSearchInput}
              onSubmit={(val) => updateFilter({ search: val.trim() })}
              className="sm:w-72"
            />
            <select
              value={sort}
              onChange={(e) => updateFilter({ sort: e.target.value })}
              aria-label="Sort products"
              className="maison-input sm:w-52 bg-maison-white/80"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="bestseller">Signature Icons</option>
            </select>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="lg:hidden btn-maison-outline py-2.5 px-4"
            >
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Sidebar Filters */}
          <aside
            className={`lg:col-span-3 space-y-8 ${
              mobileFiltersOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between lg:hidden border-b border-maison-beige pb-3">
              <span className="text-xs uppercase tracking-[0.2em]">Filter Collection</span>
              <button type="button" onClick={() => setMobileFiltersOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Categories */}
            <div>
              <h3 className="text-[11px] uppercase tracking-[0.22em] text-maison-taupe mb-4">
                Categories
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => updateFilter({ category: 'all' })}
                    className={`w-full text-left flex justify-between py-1 transition-colors ${
                      selectedCategory === 'all'
                        ? 'text-maison-dark font-medium underline underline-offset-4'
                        : 'text-maison-dark/70 hover:text-maison-dark'
                    }`}
                  >
                    <span>All Collections</span>
                  </button>
                </li>
                {categories.map((cat) => (
                  <li key={cat._id}>
                    <button
                      type="button"
                      onClick={() => updateFilter({ category: cat.slug })}
                      className={`w-full text-left flex justify-between py-1 transition-colors ${
                        selectedCategory === cat.slug
                          ? 'text-maison-dark font-medium underline underline-offset-4'
                          : 'text-maison-dark/70 hover:text-maison-dark'
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span className="text-xs text-maison-taupe">({cat.productCount || 0})</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Price Filter */}
            <div className="pt-6 border-t border-maison-beige">
              <h3 className="text-[11px] uppercase tracking-[0.22em] text-maison-taupe mb-4">
                Price Range
              </h3>
              <ul className="space-y-2.5 text-sm">
                {PRICE_RANGES.map((range) => {
                  const active = minPrice === range.min && maxPrice === range.max;
                  return (
                    <li key={range.label}>
                      <button
                        type="button"
                        onClick={() => updateFilter({ minPrice: range.min, maxPrice: range.max })}
                        className={`text-left py-1 transition-colors ${
                          active
                            ? 'text-maison-dark font-medium underline underline-offset-4'
                            : 'text-maison-dark/70 hover:text-maison-dark'
                        }`}
                      >
                        {range.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {(selectedCategory !== 'all' || search || minPrice || maxPrice) && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs uppercase tracking-[0.18em] text-maison-accent hover:text-maison-dark underline underline-offset-4"
              >
                Reset All Filters
              </button>
            )}
          </aside>

          {/* Product Grid & Pagination */}
          <div className="lg:col-span-9 space-y-12">
            <ProductGrid
              products={products}
              loading={loading}
              columns="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
              emptyAction={
                <button type="button" onClick={clearAllFilters} className="btn-maison-outline">
                  Reset Filters
                </button>
              }
            />

            {pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-8 border-t border-maison-beige">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateFilter({ page: String(p) })}
                    className={`w-10 h-10 text-xs border transition-colors ${
                      p === pagination.page
                        ? 'bg-maison-dark text-maison-bg border-maison-dark'
                        : 'border-maison-beige text-maison-dark hover:border-maison-dark'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
