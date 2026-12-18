import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

const AdminNewsletterPage = () => {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/newsletter')
      .then((res) => setSubscribers(res.data.subscribers || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/newsletter/${id}`);
      setSubscribers((prev) => prev.filter((s) => s._id !== id));
      toast.success('Subscriber removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingSpinner text="Loading Private List..." />;

  return (
    <div className="space-y-8">
      <div className="border-b border-maison-beige pb-6">
        <p className="maison-eyebrow mb-1">Editorial Dispatch</p>
        <h1 className="maison-heading-lg text-maison-dark">Newsletter Subscribers</h1>
      </div>

      <div className="bg-maison-white border border-maison-beige overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-maison-beige text-[10px] uppercase tracking-[0.18em] text-maison-taupe bg-maison-secondary/40">
              <th className="py-3.5 px-4">Email</th>
              <th className="py-3.5 px-4">Name</th>
              <th className="py-3.5 px-4">Source</th>
              <th className="py-3.5 px-4">Joined</th>
              <th className="py-3.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-maison-beige/60">
            {subscribers.map((s) => (
              <tr key={s._id}>
                <td className="py-3.5 px-4 font-medium">{s.email}</td>
                <td className="py-3.5 px-4">{s.name || '—'}</td>
                <td className="py-3.5 px-4 text-xs uppercase tracking-wider text-maison-taupe">
                  {s.source}
                </td>
                <td className="py-3.5 px-4 text-xs text-maison-taupe">{formatDate(s.createdAt)}</td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(s._id)}
                    className="p-1.5 border border-maison-beige text-maison-accent hover:border-maison-dark"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminNewsletterPage;
