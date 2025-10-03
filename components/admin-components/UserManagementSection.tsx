// components/admin/UserManagementSection.tsx

import React from 'react';
import { Plus, Upload, Search, MoreHorizontal } from 'lucide-react';

// The main user management section
const UserManagementSection = () => {
  // Replace with your actual user data
  const users = [
    { name: 'Vamsi Krishna', email: 'vamsi@eloquai.com', role: 'Student', status: 'Active', usage: 12 },
    { name: 'Jane Doe', email: 'jane.doe@example.com', role: 'Student', status: 'Invited', usage: 0 },
    { name: 'John Smith', email: 'john.smith@example.com', role: 'Student', status: 'Active', usage: 5 },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">User Management</h1>
          <p className="mt-1 text-slate-600 dark:text-gray-400">Add, remove, and manage users in your organization.</p>
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-800/50 px-4 py-2 text-sm font-medium text-slate-700 dark:text-gray-300 shadow-sm hover:bg-slate-100 dark:hover:bg-gray-800">
            <Upload size={16} /> Bulk Add
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-purple-700">
            <Plus size={16} /> Add User
          </button>
        </div>
      </div>

      <div className="mt-8 bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-xl shadow-sm">
        <div className="p-4 border-b border-slate-200 dark:border-gray-800">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500" />
            <input type="text" placeholder="Search users by name or email..." className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 dark:border-gray-700 bg-slate-50 dark:bg-gray-800 focus:ring-2 focus:ring-purple-500 outline-none" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-gray-400 uppercase bg-slate-50 dark:bg-gray-800/50">
              <tr>
                <th scope="col" className="px-6 py-3">Name</th>
                <th scope="col" className="px-6 py-3">Role</th>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3">Usage</th>
                <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, index) => (
                <tr key={index} className="border-b border-slate-200 dark:border-gray-800 hover:bg-slate-50 dark:hover:bg-gray-800/50">
                  <th scope="row" className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                    <div className="font-bold">{user.name}</div>
                    <div className="text-xs text-slate-500 dark:text-gray-400">{user.email}</div>
                  </th>
                  <td className="px-6 py-4">{user.role}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${user.status === 'Active' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">{user.usage} interviews</td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-gray-700">
                       <MoreHorizontal size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserManagementSection;