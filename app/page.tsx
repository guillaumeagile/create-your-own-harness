import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="max-w-4xl w-full mx-4 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Trekking Backpack Planner
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Plan your trekking trips collaboratively with friends. Track items, manage weight, and ensure nothing is forgotten.
        </p>
        <div className="flex justify-center space-x-4">
          <Link
            href="/register"
            className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="bg-white text-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-50 transition-colors border border-blue-600"
          >
            Sign In
          </Link>
        </div>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl mb-4">🎒</div>
            <h3 className="text-lg font-semibold mb-2">Shared Backpacks</h3>
            <p className="text-gray-600">Collaborate with your group to pack everything needed for your adventure.</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl mb-4">⚖️</div>
            <h3 className="text-lg font-semibold mb-2">Weight Tracking</h3>
            <p className="text-gray-600">Monitor total weight and get warnings when approaching your backpack limit.</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl mb-4">✅</div>
            <h3 className="text-lg font-semibold mb-2">Item Checklist</h3>
            <p className="text-gray-600">Mark items as packed and see what's still needed in real-time.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
