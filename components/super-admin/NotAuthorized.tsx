export default function NotAuthorized() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-red-50">
      <div className="p-6 bg-white rounded-2xl shadow-md text-center">
        <h1 className="text-2xl font-semibold text-red-600 mb-2">Access Denied</h1>
        <p className="text-gray-700">You don’t have permission to access this area.</p>
      </div>
    </div>
  );
}