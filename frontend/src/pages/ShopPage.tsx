import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { getCategoryBySlug, queryProducts } from '../lib/catalogService';
import { StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useStore } from '../context/StoreContext';
import { useSEO } from '../hooks/useSEO';
import { buildCanonicalUrl } from '../config/siteConfig';
import type { Category, Product } from '../types';
import { ProductCard } from '../components/ProductCard';

interface ShopPageProps {
  mode?: 'all' | 'category' | 'search';
}

export function ShopPage({ mode = 'all' }: ShopPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useStore();

  const initialQuery = searchParams.get('q') || '';
  const initialSort = searchParams.get('sort') || 'popular';

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(mode === 'category' && slug ? slug : '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const activeCategoryObj: Category | null =
    mode === 'category' && slug ? getCategoryBySlug(slug) : null;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (mode === 'category' && slug) {
      setSelectedCategory(slug);
      setPage(1);
    } else if (mode === 'all') {
      setSelectedCategory(searchParams.get('category') || '');
    }
  }, [mode, slug, searchParams]);

  useEffect(() => {
    setSearchInput(searchParams.get('q') || '');
  }, [searchParams]);

  const isUnknownCategory = mode === 'category' && Boolean(slug) && !activeCategoryObj;

  const pageTitle =
    mode === 'category' && activeCategoryObj
      ? `${activeCategoryObj.name} in Rajamahendravaram | Splendor Interiors`
      : isUnknownCategory
        ? 'Category Not Found | Splendor Interiors'
        : mode === 'search'
          ? `Search Results${initialQuery ? ` for "${initialQuery}"` : ''} | Splendor Interiors`
          : 'Furniture & Interior Catalogue — Rajamahendravaram | Splendor Interiors';

  const pageDescription =
    mode === 'category' && activeCategoryObj
      ? `${activeCategoryObj.description} Explore custom ${activeCategoryObj.name.toLowerCase()} at Splendor Interiors in Morampudi, Rajamahendravaram, Andhra Pradesh.`
      : 'Browse handcrafted sofas, teak beds, wardrobes, dining sets, TV units, pooja units, modular kitchens, and commercial interiors from Splendor Interiors in Rajamahendravaram.';

  const pageKeywords =
    mode === 'category' && activeCategoryObj
      ? `${activeCategoryObj.name}, ${activeCategoryObj.name} Rajamahendravaram, Splendor Interiors, custom furniture Andhra Pradesh, interior design Rajamahendravaram`
      : 'furniture catalogue Rajamahendravaram, modular kitchens, wardrobes, sofas, dining tables, TV units, pooja units, Splendor Interiors Andhra Pradesh';

  const canonicalPath =
    mode === 'category' && slug
      ? `/category/${slug}`
      : mode === 'search'
        ? '/search'
        : '/products';

  const categoryJsonLd =
    mode === 'category' && activeCategoryObj
      ? {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `${activeCategoryObj.name} — Splendor Interiors`,
          description: activeCategoryObj.description,
          url: buildCanonicalUrl(`/category/${activeCategoryObj.slug}`),
          breadcrumb: {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: buildCanonicalUrl('/') },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Products',
                item: buildCanonicalUrl('/products'),
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: activeCategoryObj.name,
                item: buildCanonicalUrl(`/category/${activeCategoryObj.slug}`),
              },
            ],
          },
        }
      : undefined;

  useSEO({
    title: pageTitle,
    description: pageDescription,
    keywords: pageKeywords,
    canonicalPath,
    ogImage: activeCategoryObj?.imageUrl,
    noIndex: mode === 'search' || isUnknownCategory,
    jsonLd: categoryJsonLd,
  });

  useEffect(() => {
    setError('');
    const result = queryProducts({
      search: searchInput.trim() || undefined,
      category: selectedCategory || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      sort,
      page,
      limit: 12,
    });

    setProducts(result.products);
    setTotal(result.pagination.total);
    setTotalPages(result.pagination.totalPages);
    setLoading(false);
  }, [selectedCategory, minPrice, maxPrice, sort, page, searchInput]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (searchInput.trim()) next.set('q', searchInput.trim());
    else next.delete('q');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput('');
    setMinPrice('');
    setMaxPrice('');
    setSort('popular');
    setPage(1);
    if (mode !== 'category') setSelectedCategory('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E3D9C8] p-5 sm:p-10 mb-6 sm:mb-8 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
        <div className="space-y-2 max-w-2xl min-w-0">
          <div className="text-xs text-[#6E6259] flex flex-wrap items-center gap-2">
            <Link to="/" className="hover:text-[#94743D]">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#2C1E16] font-medium">
              {activeCategoryObj ? activeCategoryObj.name : mode === 'search' ? 'Search' : 'Products'}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#1F1A17] leading-tight">
            {activeCategoryObj
              ? activeCategoryObj.name
              : mode === 'search'
                ? `Search Results${searchInput ? ` for “${searchInput}”` : ''}`
                : 'Furniture & Interior Collection'}
          </h1>
          <p className="text-sm text-[#6E6259]">
            {activeCategoryObj?.description ||
              'Explore handcrafted furniture and bespoke interior solutions tailored for Indian homes.'}
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="w-full md:w-80 relative shrink-0">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by product or material..."
            className="w-full bg-[#FAF7F2] border border-[#D8CDBE] rounded-full pl-4 pr-11 py-2.5 min-h-[44px] text-sm focus:outline-none focus:border-[#B5945B]"
          />
          <button
            type="submit"
            aria-label="Search catalog"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full text-[#4A3528]"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-4 min-h-[40px] rounded-full bg-white border border-[#D8CDBE] text-xs font-semibold"
          >
            <SlidersHorizontal className="w-4 h-4" /> {mobileFiltersOpen ? 'Hide Filters' : 'Filters'}
          </button>
          <p className="text-xs sm:text-sm text-[#6E6259]">
            Showing <span className="font-semibold text-[#2C1E16]">{products.length}</span> of{' '}
            <span className="font-semibold text-[#2C1E16]">{total}</span> pieces
          </p>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <label htmlFor="sortSelect" className="text-xs font-medium text-[#6E6259] shrink-0">
            Sort by:
          </label>
          <select
            id="sortSelect"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="bg-white border border-[#D8CDBE] rounded-full px-3.5 sm:px-4 min-h-[40px] text-xs font-semibold text-[#2C1E16] focus:outline-none focus:border-[#B5945B]"
          >
            <option value="popular">Popularity</option>
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Filters */}
        <aside
          className={`lg:col-span-3 space-y-6 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="bg-white rounded-2xl border border-[#E3D9C8] p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#1F1A17] inline-flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#B5945B]" /> Filters
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs text-[#94743D] hover:underline font-medium inline-flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Categories */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6259] mb-3">
                Categories
              </h3>
              <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
                {mode !== 'category' && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('');
                      setPage(1);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      selectedCategory === ''
                        ? 'bg-[#2C1E16] text-white'
                        : 'hover:bg-[#FAF7F2] text-[#2C1E16]'
                    }`}
                  >
                    All Categories
                  </button>
                )}
                {categories.map((cat) =>
                  mode === 'category' ? (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      className={`block px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        selectedCategory === cat.slug
                          ? 'bg-[#2C1E16] text-white'
                          : 'hover:bg-[#FAF7F2] text-[#2C1E16]'
                      }`}
                    >
                      {cat.name}
                    </Link>
                  ) : (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.slug);
                        setPage(1);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        selectedCategory === cat.slug
                          ? 'bg-[#2C1E16] text-white'
                          : 'hover:bg-[#FAF7F2] text-[#2C1E16]'
                      }`}
                    >
                      {cat.name}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Price Range */}
            <div className="pt-4 border-t border-[#EFE9DF]">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6259] mb-3">
                Price Range (₹)
              </h3>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <input
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Min ₹"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CDBE] text-xs bg-[#FAF7F2]"
                />
                <input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Max ₹"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CDBE] text-xs bg-[#FAF7F2]"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Under ₹25k', min: '', max: '25000' },
                  { label: '₹25k – ₹60k', min: '25000', max: '60000' },
                  { label: '₹60k+', min: '60000', max: '' },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setMinPrice(preset.min);
                      setMaxPrice(preset.max);
                      setPage(1);
                    }}
                    className="px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-[#E3D9C8] text-[11px] hover:border-[#B5945B]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-[#FDF4F3] border border-[#E8C0BC] text-xs text-[#8E2B22]">
              {error}
            </div>
          )}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-80 rounded-2xl bg-white border border-[#E8DFD1] animate-pulse"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E3D9C8] p-12 text-center space-y-4">
              <h3 className="font-display text-2xl font-semibold text-[#1F1A17]">
                No matching pieces found
              </h3>
              <p className="text-sm text-[#6E6259] max-w-md mx-auto">
                Try clearing your price or search filters, or contact our Rajamahendravaram team for
                custom furniture fabrication.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2.5 rounded-full bg-[#2C1E16] text-white text-xs font-semibold"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => (
                  <StaggerItem key={product.id}>
                    <ProductCard product={product} />
                  </StaggerItem>
                ))}
              </StaggerGrid>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-2 mt-8 sm:mt-10">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-4 min-h-[40px] rounded-full bg-white border border-[#D8CDBE] text-xs font-semibold disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-xs font-medium text-[#4A3528] px-3">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="px-4 min-h-[40px] rounded-full bg-white border border-[#D8CDBE] text-xs font-semibold disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
