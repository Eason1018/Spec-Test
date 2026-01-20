import { Outlet, Link, useLocation } from 'react-router-dom';

export function AppShell() {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="min-h-screen bg-calm-50">
      {/* Header */}
      <header className="bg-white border-b border-calm-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-xl font-semibold text-calm-900">Subscription Guardian</h1>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-calm-200 safe-area-inset-bottom">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-around py-2">
            <Link
              to="/home"
              className={`flex flex-col items-center px-4 py-2 rounded-lg transition-colors ${
                isActive('/home')
                  ? 'text-accent-blue bg-blue-50'
                  : 'text-calm-600 hover:text-calm-900 hover:bg-calm-100'
              }`}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              <span className="text-xs mt-1">Home</span>
            </Link>

            <Link
              to="/subscriptions"
              className={`flex flex-col items-center px-4 py-2 rounded-lg transition-colors ${
                isActive('/subscriptions')
                  ? 'text-accent-blue bg-blue-50'
                  : 'text-calm-600 hover:text-calm-900 hover:bg-calm-100'
              }`}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              <span className="text-xs mt-1">List</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Spacer for bottom nav */}
      <div className="h-16" />
    </div>
  );
}
