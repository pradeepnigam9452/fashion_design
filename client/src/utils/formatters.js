export const formatPrice = (amount) => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const getStatusBadgeStyle = (status) => {
  const map = {
    pending: 'bg-maison-secondary text-maison-accent border-maison-beige',
    confirmed: 'bg-[#E9EFE6] text-[#355E3B] border-[#C5D8BE]',
    approved: 'bg-[#E9EFE6] text-[#355E3B] border-[#C5D8BE]',
    tailoring: 'bg-[#EFE9DF] text-[#765B48] border-[#DED2C1]',
    rescheduled: 'bg-[#F5EBD8] text-[#8A5A1B] border-[#E6D3B3]',
    shipped: 'bg-[#E8EDF2] text-[#2B4C65] border-[#C9D6E2]',
    delivered: 'bg-[#292722] text-[#F9F6EF] border-[#292722]',
    completed: 'bg-[#292722] text-[#F9F6EF] border-[#292722]',
    paid: 'bg-[#E9EFE6] text-[#355E3B] border-[#C5D8BE]',
    cancelled: 'bg-[#F5E5E5] text-[#8B2E2E] border-[#E6C5C5]',
    rejected: 'bg-[#F5E5E5] text-[#8B2E2E] border-[#E6C5C5]',
    failed: 'bg-[#F5E5E5] text-[#8B2E2E] border-[#E6C5C5]',
  };
  return map[status?.toLowerCase()] || 'bg-maison-secondary text-maison-dark border-maison-beige';
};

export const resolveImageUrl = (url) => {
  if (!url) return '/images/hero-editorial.jpg';
  if (url.startsWith('http') || url.startsWith('/images/') || url.startsWith('data:')) {
    return url;
  }
  return url;
};
