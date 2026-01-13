import { useState } from 'react';
import { 
  Shield, 
  Plus, 
  Lock,
  Edit2,
  Trash2,
  Check,
  X 
} from 'lucide-react';

const RolesAccess = () => {
  const [roles] = useState([
    { id: 1, name: 'Owner', users: 1, permissions: ['all'] },
    { id: 2, name: 'Manager', users: 2, permissions: ['bookings', 'staff', 'reports', 'settings'] },
    { id: 3, name: 'Receptionist', users: 4, permissions: ['bookings', 'guests', 'rooms'] },
    { id: 4, name: 'Staff', users: 12, permissions: ['tasks'] },
  ]);

  const permissionsList = [
    { id: 'dashboard', label: 'View Dashboard' },
    { id: 'bookings', label: 'Manage Bookings' },
    { id: 'guests', label: 'Manage Guests' },
    { id: 'rooms', label: 'Manage Rooms' },
    { id: 'staff', label: 'Manage Staff' },
    { id: 'finance', label: 'View Financials' },
    { id: 'settings', label: 'System Settings' },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Roles & Permissions</h1>
          <p className="text-gray-500">Manage user access levels and security</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 shadow-sm transition-all">
          <Plus size={18} />
          Create New Role
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Roles List */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-gray-900">Active Roles</h2>
          {roles.map((role) => (
            <div key={role.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
                    <Shield size={20} />
                  </div>
                  <h3 className="font-bold text-gray-900">{role.name}</h3>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-1.5 hover:bg-gray-100 rounded-md text-gray-500">
                    <Edit2 size={14} />
                  </button>
                  <button className="p-1.5 hover:bg-red-50 rounded-md text-red-500">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-500 pl-11">{role.users} Active Users</p>
            </div>
          ))}
        </div>

        {/* Permission Matrix */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Lock className="text-orange-500" size={20} />
                <h2 className="text-lg font-bold text-gray-900">Permission Matrix</h2>
              </div>
              <p className="text-sm text-gray-500 mt-1">Configure access rights for the selected role</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 rounded-tl-lg">Permission</th>
                    <th className="px-6 py-4 text-center">Owner</th>
                    <th className="px-6 py-4 text-center">Manager</th>
                    <th className="px-6 py-4 text-center">Reception</th>
                    <th className="px-6 py-4 text-center rounded-tr-lg">Staff</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {permissionsList.map((perm) => (
                    <tr key={perm.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">{perm.label}</td>
                      <td className="px-6 py-4 text-center">
                        <Check size={18} className="mx-auto text-green-500" />
                      </td>
                      <td className="px-6 py-4 text-center">
                         <Check size={18} className="mx-auto text-green-500" />
                      </td>
                      <td className="px-6 py-4 text-center">
                        {['dashboard', 'bookings', 'guests', 'rooms'].includes(perm.id) 
                          ? <Check size={18} className="mx-auto text-green-500" />
                          : <X size={18} className="mx-auto text-gray-300" />
                        }
                      </td>
                      <td className="px-6 py-4 text-center">
                         {['dashboard'].includes(perm.id) 
                          ? <Check size={18} className="mx-auto text-green-500" />
                          : <X size={18} className="mx-auto text-gray-300" />
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end">
              <button className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors">
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RolesAccess;
