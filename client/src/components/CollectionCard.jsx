import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { resolveImageUrl } from '../utils/formatters';

const CollectionCard = ({ category, index = 0 }) => {
  return (
    <Link
      to={`/shop?category=${category.slug}`}
      className="group block relative overflow-hidden bg-maison-secondary"
    >
      <div className="aspect-[3/4] overflow-hidden">
        <img
          src={resolveImageUrl(category.image)}
          alt={category.name}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-editorial group-hover:scale-105"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-maison-dark/70 via-maison-dark/15 to-transparent" />
      <div className="absolute bottom-0 inset-x-0 p-6 text-maison-white flex items-end justify-between gap-3">
        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] text-maison-beige block mb-1">
            0{index + 1} / Collection
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight">
            {category.name}
          </h3>
        </div>
        <span className="w-9 h-9 rounded-full border border-maison-white/40 flex items-center justify-center transition-all duration-300 group-hover:bg-maison-white group-hover:text-maison-dark shrink-0">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>
    </Link>
  );
};

export default CollectionCard;
