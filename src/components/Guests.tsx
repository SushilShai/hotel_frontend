import {
  Users,
  Search,
  Filter,
  Edit,
  CheckCircle,
  AlertCircle,
  Loader,
  X,
  Trash2,
} from "lucide-react";
import { useState, useEffect } from "react";
import {
  fetchGuests,
  fetchGuestStats,
  createGuest,
  updateGuest,
  deleteGuest,
} from "../services/guestService";
import type { Guest } from "../services/guestService";

const Guests = () => {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [filteredGuests, setFilteredGuests] = useState<Guest[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [stats, setStats] = useState([
    { label: "Total Guests", value: "0", color: "bg-blue-500" },
    { label: "Active Guests", value: "0", color: "bg-green-500" },
    { label: "Verified", value: "0", color: "bg-purple-500" },
    { label: "Pending Verification", value: "0", color: "bg-yellow-500" },
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [deletingGuestId, setDeletingGuestId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    phone: string;
    country: string;
    verified: boolean;
    status: "active" | "pending" | "inactive";
    lastStay: string;
  }>({
    name: "",
    email: "",
    phone: "",
    country: "",
    verified: false,
    status: "pending",
    lastStay: "",
  });
  const [formSubmitting, setFormSubmitting] = useState(false);

  const loadGuestData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [guestData, statsData] = await Promise.all([
        fetchGuests(),
        fetchGuestStats(),
      ]);

      setGuests(guestData);
      setFilteredGuests(guestData);

      setStats([
        {
          label: "Total Guests",
          value: statsData.totalGuests.toString(),
          color: "bg-blue-500",
        },
        {
          label: "Active Guests",
          value: statsData.activeGuests.toString(),
          color: "bg-green-500",
        },
        {
          label: "Verified",
          value: statsData.verified.toString(),
          color: "bg-purple-500",
        },
        {
          label: "Pending Verification",
          value: statsData.pendingVerification.toString(),
          color: "bg-yellow-500",
        },
      ]);
    } catch (err) {
      console.error("Error loading guest data:", err);
      setError("Failed to load guest data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGuestData();
  }, []);

  // Filter guests when filters change
  useEffect(() => {
    let result = [...guests];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (guest) =>
          (guest.name?.toLowerCase() || '').includes(query) ||
          (guest.email?.toLowerCase() || '').includes(query) ||
          (guest.phone?.toLowerCase() || '').includes(query) ||
          (guest.id?.toLowerCase() || '').includes(query)
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((guest) => guest.status === statusFilter);
    }

    if (verificationFilter !== "all") {
      const isVerified = verificationFilter === "verified";
      result = result.filter((guest) => guest.verified === isVerified);
    }

    setFilteredGuests(result);
  }, [guests, searchQuery, statusFilter, verificationFilter]);


  const openEditModal = (guest: Guest) => {
    setEditingGuest(guest);
    setFormData({
      name: guest.name || "",
      email: guest.email || "",
      phone: guest.phone || "",
      country: guest.country || "",
      verified: guest.verified || false,
      status: guest.status || "pending",
      lastStay: guest.lastStay || "",
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingGuest(null);
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    try {
      if (editingGuest) {
        await updateGuest(editingGuest.id, {
          name: formData.name,
          email: formData.email || null,
          phone: formData.phone,
          country: formData.country,
          verified: formData.verified,
          status: formData.status,
          lastStay: formData.lastStay || null,
        });
      } else {
        await createGuest({
          name: formData.name,
          email: formData.email || null,
          phone: formData.phone,
          country: formData.country,
          verified: formData.verified,
          status: formData.status,
          lastStay: formData.lastStay || null,
        });
      }

      await loadGuestData();
      closeModal();
    } catch (err) {
      console.error("Error submitting form:", err);
      setError(
        editingGuest ? "Failed to update guest" : "Failed to create guest"
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteClick = (guestId: string) => {
    setDeletingGuestId(guestId);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingGuestId) return;

    try {
      setFormSubmitting(true);
      await deleteGuest(deletingGuestId);
      await loadGuestData();
      setIsDeleteConfirmOpen(false);
      setDeletingGuestId(null);
    } catch (err) {
      console.error("Error deleting guest:", err);
      setError("Failed to delete guest");
    } finally {
      setFormSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "inactive":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getVerificationStatus = (verified: boolean) => {
    return verified ? (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
        <CheckCircle size={14} />
        Verified
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
        <AlertCircle size={14} />
        Pending
      </span>
    );
  };

  return (
    <div className="p-6 bg-gray-50 min-h-full overflow-y-auto">
      {/* Error Alert */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
          <AlertCircle size={20} className="text-red-600 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-800">{error}</p>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-red-600 hover:text-red-700"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader size={32} className="text-[#FF8C42] animate-spin" />
          <span className="ml-3 text-gray-600">Loading guest data...</span>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
            {stats.map((stat, idx) => (
              <div
                key={idx}
                className="bg-white border border-gray-200 rounded-xl p-5"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}
                  >
                    <Users size={24} className="text-white" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">
                      {stat.value}
                    </div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Filters and Search */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Search by guest name, email, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
                />
              </div>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                  setVerificationFilter("all");
                }}
                className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <Filter size={18} />
                Clear Filters
              </button>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="inactive">Inactive</option>
              </select>
              <select
                value={verificationFilter}
                onChange={(e) => setVerificationFilter(e.target.value)}
                className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
              >
                <option value="all">Verification Status</option>
                <option value="verified">Verified</option>
                <option value="not-verified">Not Verified</option>
              </select>
            </div>
          </div>

          {/* Table View for More Details */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                All Guests - Detailed View
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({filteredGuests.length}{" "}
                  {filteredGuests.length === 1 ? "guest" : "guests"})
                </span>
              </h2>
            </div>
            {filteredGuests.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <AlertCircle size={48} className="mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600 font-medium">No guests found</p>
                <p className="text-sm text-gray-500 mt-1">
                  Try adjusting your search or filters
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Guest
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Phone
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Country
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Bookings
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Verification
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredGuests.map((guest) => (
                      <tr
                        key={guest.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#FF8C42] to-[#FF6B35] flex items-center justify-center text-white text-xs font-bold">
                              {guest.name.charAt(0)}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {guest.name}
                              </div>
                              <div className="text-xs text-gray-500">
                                {guest.id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {guest.email ? (
                            <a
                              href={`mailto:${guest.email}`}
                              className="text-sm text-[#FF8C42] hover:underline"
                            >
                              {guest.email}
                            </a>
                          ) : (
                            <span className="text-sm text-gray-400">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {guest.phone}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {guest.country}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {guest.bookings}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getVerificationStatus(guest.verified)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(
                              guest.status
                            )}`}
                          >
                            <span className="capitalize">{guest.status}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded text-xs font-medium hover:bg-blue-100 transition-colors">
                              View Bookings
                            </button>
                            <button
                              onClick={() => openEditModal(guest)}
                              className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                              title="Edit Guest"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(guest.id)}
                              className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                              title="Delete Guest"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingGuest ? "Edit Guest" : "Add New Guest"}
              </h3>
              <button
                onClick={closeModal}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  placeholder="Enter guest name"
                  required
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleFormChange}
                  placeholder="Enter email (optional)"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleFormChange}
                  placeholder="Enter phone number"
                  required
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleFormChange}
                  placeholder="Enter country"
                  required
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleFormChange}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                >
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Stay
                </label>
                <input
                  type="date"
                  name="lastStay"
                  value={formData.lastStay}
                  onChange={handleFormChange}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="verified"
                  id="verified"
                  checked={formData.verified}
                  onChange={handleFormChange}
                  className="w-4 h-4 text-[#FF8C42] focus:ring-[#FF8C42] border-gray-300 rounded"
                />
                <label
                  htmlFor="verified"
                  className="text-sm font-medium text-gray-700"
                >
                  Verified Guest
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="flex-1 px-4 py-2 bg-[#FF8C42] text-white rounded-lg text-sm font-medium hover:bg-[#FF7A2E] transition-colors disabled:opacity-50"
                >
                  {formSubmitting
                    ? "Saving..."
                    : editingGuest
                    ? "Update Guest"
                    : "Add Guest"}
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Delete Guest
              </h3>
            </div>
            <div className="px-6 py-4">
              <p className="text-gray-600 mb-4">
                Are you sure you want to delete this guest? This action cannot
                be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={confirmDelete}
                  disabled={formSubmitting}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {formSubmitting ? "Deleting..." : "Delete"}
                </button>
                <button
                  onClick={() => {
                    setIsDeleteConfirmOpen(false);
                    setDeletingGuestId(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Guests;
