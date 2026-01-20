import { Link } from 'react-router-dom';
import { useHomeSummary } from '@/state/useHomeSummary';
import { AlertBanner } from '@/components/home/AlertBanner';
import { UpcomingGroups } from '@/components/home/UpcomingGroups';

export function HomePage() {
  const { data, loading, error } = useHomeSummary();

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

  if (error) {
    return (
      <div className="card bg-red-50 border-red-200">
        <p className="text-red-800 font-medium">Error loading home data</p>
        <p className="text-red-600 text-sm mt-1">{error.message}</p>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header with monthly total */}
      <div className="card bg-accent-blue text-white">
        <h2 className="text-sm font-medium opacity-90">This Month's Total</h2>
        <p className="text-3xl font-bold mt-1">${data.monthlyTotal.toFixed(2)}</p>
        <p className="text-sm opacity-75 mt-2">
          {data.groups.reduce((sum, g) => sum + g.charges.length, 0)} subscriptions
        </p>
      </div>

      {/* Trial alerts */}
      {data.trialAlerts.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-calm-900 mb-3">Trials Ending Soon</h2>
          <AlertBanner alerts={data.trialAlerts} />
        </div>
      )}

      {/* Upcoming charges grouped */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-calm-900">Upcoming Charges</h2>
          <Link to="/subscriptions/new" className="text-accent-blue hover:text-blue-600 text-sm font-medium">
            + Add New
          </Link>
        </div>
        <UpcomingGroups groups={data.groups} />
      </div>
    </div>
  );
}

export default HomePage;
