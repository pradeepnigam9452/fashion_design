import ProductCard from './ProductCard';
import LoadingSpinner from './LoadingSpinner';

const ProductGrid = ({
  products = [],
  loading = false,
  columns = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  emptyTitle = 'No Atelier Pieces Found',
  emptyMessage = 'Try adjusting your filters or explore our full seasonal collection.',
  emptyAction = null,
}) => {
  if (loading) {
    return <LoadingSpinner text="Curating Collection..." />;
  }

  if (!products.length) {
    return (
      <div className="py-20 text-center border border-maison-beige bg-maison-secondary/40 px-6">
        <p className="maison-eyebrow mb-2">MAISON Archive</p>
        <h3 className="font-serif text-2xl sm:text-3xl text-maison-dark mb-3">{emptyTitle}</h3>
        <p className="text-sm text-maison-taupe max-w-md mx-auto mb-6">{emptyMessage}</p>
        {emptyAction}
      </div>
    );
  }

  return (
    <div className={`grid ${columns} gap-x-6 gap-y-12`}>
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;
