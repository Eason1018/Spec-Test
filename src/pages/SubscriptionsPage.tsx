import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Subscription, SubscriptionFilters } from '@/models/types';
import { getAllSubscriptions } from '@/storage/subscriptionsRepo';
import { SubscriptionListItem } from '@/components/subscriptions/SubscriptionListItem';

export function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [filteredSubscriptions, setFilteredSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<SubscriptionFilters>({
    query: '',
    status: undefined,
    sort: 'nextChargeDate',
    order: 'asc',
  });

  useEffect(() => {
    loadSubscriptions();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [subscriptions, filters]);

  const loadSubscriptions = async () => {
    try {
      setLoading(true);
      const data = await getAllSubscriptions();
      setSubscriptions(data);
    } catch (error) {
      console.error('Failed to load subscriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...subscriptions];

    // Search filter
    if (filters.query) {
      const query = filters.query.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.category?.toLowerCase().includes(query) ||
          s.notes?.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (filters.status) {
      result = result.filter((s) => s.status === filters.status);
    }

    // Sort
    if (filters.sort === 'nextChargeDate') {
      result.sort((a, b) => {
        const dateA = new Date(a.nextChargeDate).getTime();
        const dateB = new Date(b.nextChargeDate).getTime();
        return filters.order === 'asc' ? dateA - dateB : dateB - dateA;
      });
    } else if (filters.sort === 'price') {
      result.sort((a, b) => {
        return filters.order === 'asc' ? a.price - b.price : b.price - a.price;
      });
    }

    setFilteredSubscriptions(result);
  };

  const handleFilterChange = (key: keyof SubscriptionFilters, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-blue mx-auto mb-4"></div>
          <p className="text-calm-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-calm-900">Subscriptions</h1>
        <Link to="/subscriptions/new" className="btn-primary">
          + Add New
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="card space-y-4">
        <input
          type="text"
          placeholder="Search subscriptions..."
          className="input"
          value={filters.query}
          onChange={(e) => handleFilterChange('query', e.target.value)}
        />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Status</label>
            <select
              className="input"
              value={filters.status || ''}
              onChange={(e) => handleFilterChange('status', e.target.value || undefined)}
            >
              <option value="">All</option>
              <option value="Trial">Trial</option>
              <option value="Active">Active</option>
              <option value="Canceled">Canceled</option>
            </select>
          </div>

          <div>
            <label className="label">Sort by</label>
            <select
              className="input"
              value={`${filters.sort}-${filters.order}`}
              onChange={(e) => {
                const [sort, order] = e.target.value.split('-');
                handleFilterChange('sort', sort);
                handleFilterChange('order', order);
              }}
            >
              <option value="nextChargeDate-asc">Next charge (earliest)</option>
              <option value="nextChargeDate-desc">Next charge (latest)</option>
              <option value="price-desc">Price (high to low)</option>
              <option value="price-asc">Price (low to high)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {filteredSubscriptions.length === 0 ? (
        <div className="text-center py-12">
          <svg
            className="w-16 h-16 text-calm-300 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <p className="text-calm-600 text-lg">
            {filters.query || filters.status ? 'No subscriptions match your filters' : 'No subscriptions yet'}
          </p>
          {!filters.query && !filters.status && (
            <Link to="/subscriptions/new" className="text-accent-blue hover:text-blue-600 text-sm mt-2 inline-block">
              Add your first subscription
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSubscriptions.map((subscription) => (
            <SubscriptionListItem key={subscription.id} subscription={subscription} />
          ))}
        </div>
      )}
    </div>
  );
}

export default SubscriptionsPage;
