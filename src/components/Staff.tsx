import { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Mail, 
  Phone, 
  Briefcase,
  X,
  Edit2,
  Trash2,
  Loader,
  Calendar
} from 'lucide-react';
import { 
  fetchStaff, 
  createStaff, 
  updateStaff, 
  deleteStaff, 
  fetchStaffStats 
} from '../services/staffService';
import type { Staff, StaffStats } from '../services/staffService';

type ModalType = 'none' | 'add' | 'edit' | 'delete';

const StaffPage = () => {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [stats, setStats] = useState<StaffStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [activeModal, setActiveModal] = useState<ModalType>('none');
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [formData, setFormData] = useState<Partial<Staff>>({
    name: '',
    role: 'Receptionist',
    email: '',
    phone: '',
    status: 'Active',
    salary: 0,
    shift: 'Morning',
    dateJoined: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [staffData, statsData] = await Promise.all([
        fetchStaff(),
        fetchStaffStats()
      ]);
      setStaffList(staffData);
      setStats(statsData);
    } catch (error) {
      console.error("Failed to load staff data", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      if (activeModal === 'add') {
        // Set default join date if not provided
        const staffData = {
           ...formData,
           dateJoined: formData.dateJoined || new Date().toISOString().split('T')[0]
        };
        await createStaff(staffData as Omit<Staff, 'id'>);
      } else if (activeModal === 'edit' && selectedStaff) {
        await updateStaff(selectedStaff.id, formData);
      }
      await loadData();
      resetForm();
    } catch (error) {
      console.error("Error saving staff:", error);
      alert("Failed to save staff member");
    }
  };

  const handleDelete = async () => {
    if (!selectedStaff) return;
    try {
      await deleteStaff(selectedStaff.id);
      await loadData();
      resetForm();
    } catch (error) {
      console.error("Error deleting staff:", error);
      alert("Failed to delete staff member");
    }
  };

  const resetForm = () => {
    setActiveModal('none');
    setSelectedStaff(null);
    setFormData({
      name: '',
      role: 'Receptionist',
      email: '',
      phone: '',
      status: 'Active',
      salary: 0,
      shift: 'Morning',
      dateJoined: ''
    });
  };

  const openEditModal = (staff: Staff) => {
    setSelectedStaff(staff);
    setFormData(staff);
    setActiveModal('edit');
  };

  const openDeleteModal = (staff: Staff) => {
    setSelectedStaff(staff);
    setActiveModal('delete');
  };

  const filteredStaff = staffList.filter(staff => 
    staff.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staff.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staff.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-700';
      case 'On Leave': return 'bg-yellow-100 text-yellow-700';
      case 'Inactive': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader size={32} className="text-orange-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff Management</h1>
          <p className="text-gray-500">Manage your employees, roles, and schedules</p>
        </div>
        <button 
          onClick={() => setActiveModal('add')}
          className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
        >
          <Plus size={18} />
          Add Employee
        </button>
      </div>

      {/* Search and Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm md:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <h3 className="font-bold text-gray-900">Search Staff</h3>
            <span className="text-xs font-medium px-2 py-1 bg-gray-100 text-gray-600 rounded-full">{filteredStaff.length} Employees</span>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by name, role, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
            />
          </div>
        </div>
        <div className="bg-linear-to-br from-gray-800 to-gray-900 text-white p-5 rounded-xl shadow-lg flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Total Employees</p>
              <h3 className="text-3xl font-bold">{stats?.totalStaff || 0}</h3>
            </div>
            <div className="p-2 bg-white/10 rounded-lg">
              <Users size={20} className="text-orange-400" />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <div className="flex-1 bg-white/10 rounded-lg p-2 text-center">
              <span className="block text-xl font-bold">{stats?.active || 0}</span>
              <span className="text-xs text-gray-400">Active</span>
            </div>
            <div className="flex-1 bg-white/10 rounded-lg p-2 text-center">
              <span className="block text-xl font-bold">{stats?.onLeave || 0}</span>
              <span className="text-xs text-gray-400">On Leave</span>
            </div>
          </div>
        </div>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStaff.map((staff) => (
          <div key={staff.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 group relative">
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex gap-1 bg-white shadow-xs rounded-lg p-1 border border-gray-100">
                    <button 
                        onClick={() => openEditModal(staff)}
                        className="p-1.5 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-md"
                    >
                        <Edit2 size={16} />
                    </button>
                    <button 
                        onClick={() => openDeleteModal(staff)}
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>

            <div className="flex justify-between items-start mb-4">
              <div className="flex gap-4">
                <div className="w-14 h-14 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xl border-2 border-white shadow-xs">
                  {staff.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 group-hover:text-orange-600 transition-colors">{staff.name}</h3>
                  <p className="text-sm text-gray-500">{staff.role}</p>
                </div>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Mail size={16} className="text-gray-400" />
                <span>{staff.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Phone size={16} className="text-gray-400" />
                <span>{staff.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Briefcase size={16} className="text-gray-400" />
                <span>{staff.shift} Shift</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(staff.status)}`}>
                {staff.status}
              </span>
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Calendar size={12} />
                Joined {staff.dateJoined}
              </span>
            </div>
          </div>
        ))}
      </div>

       {/* Modals */}
       {activeModal !== 'none' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            {activeModal === 'delete' ? (
                <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Staff Member</h3>
                    <p className="text-gray-600 mb-6">Are you sure you want to remove {selectedStaff?.name}? This action cannot be undone.</p>
                    <div className="flex gap-3">
                        <button 
                            onClick={resetForm}
                            className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={handleDelete}
                            className="flex-1 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
                        >
                            Delete
                        </button>
                    </div>
                </div>
            ) : (
                <>
                <div className="flex items-center justify-between p-5 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900">
                        {activeModal === 'add' ? 'Add Employee' : 'Edit Employee'}
                    </h3>
                    <button onClick={resetForm} className="p-2 hover:bg-gray-100 rounded-lg">
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>
                <div className="p-5 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                            placeholder="John Doe"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
                            <select
                                value={formData.role}
                                onChange={(e) => setFormData({...formData, role: e.target.value as Staff['role']})}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                            >
                                <option value="Manager">Manager</option>
                                <option value="Receptionist">Receptionist</option>
                                <option value="Housekeeping">Housekeeping</option>
                                <option value="Chef">Chef</option>
                                <option value="Waiter">Waiter</option>
                                <option value="Security">Security</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({...formData, status: e.target.value as Staff['status']})}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                            >
                                <option value="Active">Active</option>
                                <option value="On Leave">On Leave</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                                placeholder="email@hotel.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                                placeholder="+91..."
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Shift</label>
                             <select
                                value={formData.shift}
                                onChange={(e) => setFormData({...formData, shift: e.target.value as Staff['shift']})}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                            >
                                <option value="Morning">Morning</option>
                                <option value="Evening">Evening</option>
                                <option value="Night">Night</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Salary (₹)</label>
                            <input
                                type="number"
                                value={formData.salary}
                                onChange={(e) => setFormData({...formData, salary: Number(e.target.value)})}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                            />
                        </div>
                    </div>
                </div>
                <div className="flex gap-3 p-5 border-t border-gray-100">
                    <button
                        onClick={resetForm}
                        className="flex-1 py-2.5 px-4 border border-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="flex-1 py-2.5 px-4 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600"
                    >
                         {activeModal === 'add' ? 'Add Employee' : 'Save Changes'}
                    </button>
                </div>
                </>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default StaffPage;
