import {
  Calendar,
  Search,
  Filter,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  X,
  Loader,
  AlertCircle,
  Trash2,
} from "lucide-react";
import { useState, useEffect } from "react";
import {
  fetchBookings,
  fetchBookingStats,
  createBooking,
  updateBooking,
  deleteBooking,
  updateBookingStatus,
  updatePaymentStatus,
} from "../services/bookingService";
import type { Booking } from "../services/bookingService";

const Bookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stats, setStats] = useState([
    { label: "Total Bookings", value: "0", color: "bg-blue-500" },
    { label: "Checked In", value: "0", color: "bg-green-500" },
    { label: "Pending", value: "0", color: "bg-yellow-500" },
    { label: "Revenue Today", value: "$0", color: "bg-purple-500" },
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [viewingBooking, setViewingBooking] = useState<Booking | null>(null);
  const [deletingBookingId, setDeletingBookingId] = useState<string | null>(
    null
  );
  const [statusChangeBooking, setStatusChangeBooking] =
    useState<Booking | null>(null);
  const [paymentChangeBooking, setPaymentChangeBooking] =
    useState<Booking | null>(null);
  const [formData, setFormData] = useState<{
    id: string;
    guestId: string;
    guestName: string;
    roomId: string;
    room: string;
    checkIn: string;
    checkInTime: string;
    checkOut: string;
    checkOutTime: string;
    nights: number;
    status:
      | "confirmed"
      | "checked-in"
      | "pending"
      | "checked-out"
      | "cancelled";
    amount: string;
    payment: "paid" | "partial" | "pending" | "refunded";
  }>({
    id: "",
    guestId: "",
    guestName: "",
    roomId: "",
    room: "",
    checkIn: "",
    checkInTime: "14:00",
    checkOut: "",
    checkOutTime: "11:00",
    nights: 1,
    status: "pending",
    amount: "",
    payment: "pending",
  });
  const [formSubmitting, setFormSubmitting] = useState(false);

  const loadBookingData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [bookingData, statsData] = await Promise.all([
        fetchBookings(),
        fetchBookingStats(),
      ]);

      setBookings(bookingData);
      setFilteredBookings(bookingData);

      setStats([
        {
          label: "Total Bookings",
          value: statsData.totalBookings.toString(),
          color: "bg-blue-500",
        },
        {
          label: "Checked In",
          value: statsData.checkedIn.toString(),
          color: "bg-green-500",
        },
        {
          label: "Pending",
          value: statsData.pending.toString(),
          color: "bg-yellow-500",
        },
        {
          label: "Revenue Today",
          value: `$${statsData.revenueToday.toLocaleString()}`,
          color: "bg-purple-500",
        },
      ]);
    } catch (err) {
      console.error("Error loading booking data:", err);
      setError("Failed to load booking data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookingData();
  }, []);

  useEffect(() => {
    let result = [...bookings];
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (booking) =>
          booking.id.toLowerCase().includes(query) ||
          booking.guestName.toLowerCase().includes(query) ||
          (typeof booking.room === 'string' ? booking.room : booking.room.name).toLowerCase().includes(query)
      );
    }
    if (statusFilter !== "all") {
      result = result.filter((booking) => booking.status === statusFilter);
    }
    setFilteredBookings(result);
  }, [bookings, searchQuery, statusFilter]);

  useEffect(() => {
    if (formData.checkIn && formData.checkOut) {
      const start = new Date(formData.checkIn);
      const end = new Date(formData.checkOut);
      const diffTime = end.getTime() - start.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays > 0) {
        setFormData((prev) => ({ ...prev, nights: diffDays }));
      }
    }
  }, [formData.checkIn, formData.checkOut]);


  const openEditModal = (booking: Booking) => {
    setEditingBooking(booking);
    setFormData({
      id: booking.id,
      guestId: booking.guestId,
      guestName: booking.guestName,
      roomId: booking.roomId,
      room: typeof booking.room === 'object' ? booking.room.id : booking.room,
      checkIn: booking.checkIn,
      checkInTime: booking.checkInTime || "14:00",
      checkOut: booking.checkOut,
      checkOutTime: booking.checkOutTime || "11:00",
      nights: booking.nights,
      status: booking.status,
      amount: booking.amount,
      payment: booking.payment,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingBooking(null);
  };

  const openViewModal = (booking: Booking) => {
    setViewingBooking(booking);
    setIsViewModalOpen(true);
  };

  const openStatusModal = (booking: Booking) => {
    setStatusChangeBooking(booking);
    setIsStatusModalOpen(true);
  };

  const openPaymentModal = (booking: Booking) => {
    setPaymentChangeBooking(booking);
    setIsPaymentModalOpen(true);
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "nights" ? parseInt(value, 10) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    try {
      if (editingBooking) {
        await updateBooking(editingBooking.id, {
          guestId: formData.guestId,
          guestName: formData.guestName,
          roomId: formData.roomId,
          room: formData.room,
          checkIn: formData.checkIn,
          checkInTime: formData.checkInTime,
          checkOut: formData.checkOut,
          checkOutTime: formData.checkOutTime,
          nights: formData.nights,
          status: formData.status,
          amount: formData.amount,
          payment: formData.payment,
        });
      } else {
        await createBooking({
          id: formData.id,
          guestId: formData.guestId,
          guestName: formData.guestName,
          roomId: formData.roomId,
          room: formData.room,
          checkIn: formData.checkIn,
          checkInTime: formData.checkInTime,
          checkOut: formData.checkOut,
          checkOutTime: formData.checkOutTime,
          nights: formData.nights,
          status: formData.status,
          amount: formData.amount,
          payment: formData.payment,
        });
      }
      await loadBookingData();
      closeModal();
    } catch (err) {
      console.error("Error submitting form:", err);
      setError(
        editingBooking ? "Failed to update booking" : "Failed to create booking"
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteClick = (bookingId: string) => {
    setDeletingBookingId(bookingId);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingBookingId) return;
    try {
      setFormSubmitting(true);
      await deleteBooking(deletingBookingId);
      await loadBookingData();
      setIsDeleteConfirmOpen(false);
      setDeletingBookingId(null);
    } catch (err) {
      console.error("Error deleting booking:", err);
      setError("Failed to delete booking");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleStatusChange = async (
    newStatus:
      | "confirmed"
      | "checked-in"
      | "pending"
      | "checked-out"
      | "cancelled"
  ) => {
    if (!statusChangeBooking) return;
    try {
      setFormSubmitting(true);
      await updateBookingStatus(statusChangeBooking.id, newStatus);
      await loadBookingData();
      setIsStatusModalOpen(false);
      setStatusChangeBooking(null);
    } catch (err) {
      console.error("Error updating status:", err);
      setError("Failed to update booking status");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handlePaymentChange = async (
    newPayment: "paid" | "partial" | "pending" | "refunded"
  ) => {
    if (!paymentChangeBooking) return;
    try {
      setFormSubmitting(true);
      await updatePaymentStatus(paymentChangeBooking.id, newPayment);
      await loadBookingData();
      setIsPaymentModalOpen(false);
      setPaymentChangeBooking(null);
    } catch (err) {
      console.error("Error updating payment:", err);
      setError("Failed to update payment status");
    } finally {
      setFormSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-blue-100 text-blue-700";
      case "checked-in":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "checked-out":
        return "bg-gray-100 text-gray-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getPaymentColor = (payment: string) => {
    switch (payment) {
      case "paid":
        return "bg-green-100 text-green-700";
      case "partial":
        return "bg-orange-100 text-orange-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "refunded":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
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
          <span className="ml-3 text-gray-600">Loading booking data...</span>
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
                    <Calendar size={24} className="text-white" />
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
                  placeholder="Search by guest name, booking ID, or room..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
                />
              </div>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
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
                <option value="confirmed">Confirmed</option>
                <option value="checked-in">Checked In</option>
                <option value="pending">Pending</option>
                <option value="checked-out">Checked Out</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Bookings Table */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                All Bookings
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({filteredBookings.length}{" "}
                  {filteredBookings.length === 1 ? "booking" : "bookings"})
                </span>
              </h2>
            </div>
            {filteredBookings.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <AlertCircle size={48} className="mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600 font-medium">No bookings found</p>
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
                        Booking ID
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Guest Name
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Room
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Check In
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Check Out
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Nights
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Payment
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredBookings.map((booking) => (
                      <tr
                        key={booking.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {booking.id}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#FF8C42] to-[#FF6B35] flex items-center justify-center text-white text-sm font-semibold">
                              {booking.guestName.charAt(0)}
                            </div>
                            <div className="text-sm font-medium text-gray-900">
                              {booking.guestName}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {typeof booking.room === 'object' ? booking.room.id : booking.room}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {booking.checkIn}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {booking.checkOut}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {booking.nights}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-gray-900">
                            {booking.amount}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => openStatusModal(booking)}
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(
                              booking.status
                            )} hover:opacity-80 transition-opacity`}
                          >
                            {booking.status}
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => openPaymentModal(booking)}
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getPaymentColor(
                              booking.payment
                            )} hover:opacity-80 transition-opacity`}
                          >
                            {booking.payment}
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openViewModal(booking)}
                              className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                              title="View Details"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              onClick={() => openEditModal(booking)}
                              className="p-1.5 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
                              title="Edit Booking"
                            >
                              <Edit size={16} />
                            </button>
                            {booking.status === "pending" && (
                              <button
                                onClick={() => {
                                  setStatusChangeBooking(booking);
                                  handleStatusChange("confirmed");
                                }}
                                className="p-1.5 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
                                title="Confirm Booking"
                              >
                                <CheckCircle size={16} />
                              </button>
                            )}
                            {booking.status !== "cancelled" &&
                              booking.status !== "checked-out" && (
                                <button
                                  onClick={() => {
                                    setStatusChangeBooking(booking);
                                    handleStatusChange("cancelled");
                                  }}
                                  className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                  title="Cancel Booking"
                                >
                                  <XCircle size={16} />
                                </button>
                              )}
                            <button
                              onClick={() => handleDeleteClick(booking.id)}
                              className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                              title="Delete Booking"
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
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingBooking ? "Edit Booking" : "New Booking"}
              </h3>
              <button
                onClick={closeModal}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {!editingBooking && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Booking ID
                  </label>
                  <input
                    type="text"
                    name="id"
                    value={formData.id}
                    onChange={handleFormChange}
                    placeholder="e.g., BK001"
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Guest ID
                  </label>
                  <input
                    type="text"
                    name="guestId"
                    value={formData.guestId}
                    onChange={handleFormChange}
                    placeholder="e.g., G001"
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Guest Name
                  </label>
                  <input
                    type="text"
                    name="guestName"
                    value={formData.guestName}
                    onChange={handleFormChange}
                    placeholder="John Anderson"
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Room ID
                  </label>
                  <input
                    type="text"
                    name="roomId"
                    value={formData.roomId}
                    onChange={handleFormChange}
                    placeholder="e.g., 101"
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Room Description
                  </label>
                  <input
                    type="text"
                    name="room"
                    value={formData.room}
                    onChange={handleFormChange}
                    placeholder="101 - Deluxe Suite"
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check In Date
                  </label>
                  <input
                    type="date"
                    name="checkIn"
                    value={formData.checkIn}
                    onChange={handleFormChange}
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check In Time
                  </label>
                  <input
                    type="time"
                    name="checkInTime"
                    value={formData.checkInTime}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check Out Date
                  </label>
                  <input
                    type="date"
                    name="checkOut"
                    value={formData.checkOut}
                    onChange={handleFormChange}
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check Out Time
                  </label>
                  <input
                    type="time"
                    name="checkOutTime"
                    value={formData.checkOutTime}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nights
                  </label>
                  <input
                    type="number"
                    name="nights"
                    value={formData.nights}
                    onChange={handleFormChange}
                    min="1"
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount
                  </label>
                  <input
                    type="text"
                    name="amount"
                    value={formData.amount}
                    onChange={handleFormChange}
                    placeholder="e.g., $450"
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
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
                    <option value="confirmed">Confirmed</option>
                    <option value="checked-in">Checked In</option>
                    <option value="checked-out">Checked Out</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment
                  </label>
                  <select
                    name="payment"
                    value={formData.payment}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                  >
                    <option value="pending">Pending</option>
                    <option value="partial">Partial</option>
                    <option value="paid">Paid</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="flex-1 px-4 py-2 bg-[#FF8C42] text-white rounded-lg text-sm font-medium hover:bg-[#FF7A2E] transition-colors disabled:opacity-50"
                >
                  {formSubmitting
                    ? "Saving..."
                    : editingBooking
                    ? "Update Booking"
                    : "Create Booking"}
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

      {/* View Details Modal */}
      {isViewModalOpen && viewingBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">
                Booking Details
              </h3>
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Booking ID</p>
                  <p className="font-medium">{viewingBooking.id}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Guest</p>
                  <p className="font-medium">{viewingBooking.guestName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Room</p>
                  <p className="font-medium">{typeof viewingBooking.room === 'object' ? viewingBooking.room.id : viewingBooking.room}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Nights</p>
                  <p className="font-medium">{viewingBooking.nights}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Check In</p>
                  <p className="font-medium">{viewingBooking.checkIn} {viewingBooking.checkInTime && `at ${viewingBooking.checkInTime}`}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Check Out</p>
                  <p className="font-medium">{viewingBooking.checkOut} {viewingBooking.checkOutTime && `at ${viewingBooking.checkOutTime}`}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Amount</p>
                  <p className="font-medium text-[#FF8C42]">
                    {viewingBooking.amount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Status</p>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                      viewingBooking.status
                    )}`}
                  >
                    {viewingBooking.status}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Payment</p>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getPaymentColor(
                      viewingBooking.payment
                    )}`}
                  >
                    {viewingBooking.payment}
                  </span>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200">
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="w-full px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Delete Booking
              </h3>
            </div>
            <div className="px-6 py-4">
              <p className="text-gray-600 mb-4">
                Are you sure you want to delete this booking? This action cannot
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
                    setDeletingBookingId(null);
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

      {/* Status Change Modal */}
      {isStatusModalOpen && statusChangeBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Change Booking Status
              </h3>
              <p className="text-sm text-gray-500">
                Booking {statusChangeBooking.id}
              </p>
            </div>
            <div className="px-6 py-4 space-y-2">
              {(
                [
                  "pending",
                  "confirmed",
                  "checked-in",
                  "checked-out",
                  "cancelled",
                ] as const
              ).map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status)}
                  disabled={formSubmitting}
                  className={`w-full px-4 py-3 rounded-lg text-sm font-medium text-left capitalize transition-colors ${
                    statusChangeBooking.status === status
                      ? "bg-[#FF8C42] text-white"
                      : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {status.replace("-", " ")}
                </button>
              ))}
            </div>
            <div className="px-6 py-4 border-t border-gray-200">
              <button
                onClick={() => {
                  setIsStatusModalOpen(false);
                  setStatusChangeBooking(null);
                }}
                className="w-full px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Status Modal */}
      {isPaymentModalOpen && paymentChangeBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Change Payment Status
              </h3>
              <p className="text-sm text-gray-500">
                Booking {paymentChangeBooking.id}
              </p>
            </div>
            <div className="px-6 py-4 space-y-2">
              {(["pending", "partial", "paid", "refunded"] as const).map(
                (payment) => (
                  <button
                    key={payment}
                    onClick={() => handlePaymentChange(payment)}
                    disabled={formSubmitting}
                    className={`w-full px-4 py-3 rounded-lg text-sm font-medium text-left capitalize transition-colors ${
                      paymentChangeBooking.payment === payment
                        ? "bg-[#FF8C42] text-white"
                        : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {payment}
                  </button>
                )
              )}
            </div>
            <div className="px-6 py-4 border-t border-gray-200">
              <button
                onClick={() => {
                  setIsPaymentModalOpen(false);
                  setPaymentChangeBooking(null);
                }}
                className="w-full px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bookings;
