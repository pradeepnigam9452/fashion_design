import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SearchBar = ({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search silk trenches, bridal gowns, tailoring...',
  className = '',
  navigateOnSubmit = false,
}) => {
  const [localVal, setLocalVal] = useState(value || '');
  const navigate = useNavigate();

  const currentVal = value !== undefined ? value : localVal;

  const handleChange = (e) => {
    const val = e.target.value;
    if (onChange) onChange(val);
    else setLocalVal(val);
  };

  const handleClear = () => {
    if (onChange) onChange('');
    else setLocalVal('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(currentVal);
    } else if (navigateOnSubmit) {
      const q = currentVal.trim();
      navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`relative flex items-center ${className}`}>
      <Search className="w-4 h-4 text-maison-taupe absolute left-3.5 pointer-events-none" />
      <input
        type="text"
        value={currentVal}
        onChange={handleChange}
        placeholder={placeholder}
        aria-label="Search MAISON catalog"
        className="w-full bg-maison-white/80 border border-maison-beige pl-10 pr-9 py-2.5 text-sm text-maison-dark placeholder:text-maison-taupe focus:border-maison-dark transition-colors"
      />
      {currentVal && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-3 text-maison-taupe hover:text-maison-dark transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </form>
  );
};

export default SearchBar;
