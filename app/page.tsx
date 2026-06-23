import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Trekking Backpack Planner
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Plan your trekking weekends with friends. Collaborate on packing lists, 
            track weights, and ensure nothing is forgotten.
          </p>
          
          <div className="space-y-4">
            <Link
              href="/login"
              className="block w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg text-center transition-colors"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="block w-full bg-white border-2 border-green-600 text-green-600 hover:bg-green-50 font-semibold py-3 px-6 rounded-lg text-center transition-colors"
            >
              Create Account
            </Link>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Features</h2>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                Collaborative group planning
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                Weight tracking with limits
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                Category-based item organization
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                Real-time packing status
              </li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
