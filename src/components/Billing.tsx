import {
  Search,
  Filter,
  Eye,
  Edit,
  Plus,
  X,
  Loader,
  AlertCircle,
  Trash2,
  FileText,
  DollarSign,
  Clock,
  CheckCircle,
  RefreshCw,
  Download,
  Printer,
} from "lucide-react";
import { useState, useEffect } from "react";
import {
  fetchInvoices,
  fetchBillingStats,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  recordPayment,
  processRefund,
} from "../services/billingService";
import type { Invoice } from "../services/billingService";
import { fetchBookingById } from "../services/bookingService";
import { fetchGuests } from "../services/guestService";

// Helper function to safely format dates
const formatDate = (dateString: string | undefined | null): string => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString();
};

const Billing = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stats, setStats] = useState([
    { label: "Total Revenue", value: "$0", color: "bg-green-500", icon: DollarSign },
    { label: "Pending Payments", value: "$0", color: "bg-yellow-500", icon: Clock },
    { label: "Paid Invoices", value: "0", color: "bg-blue-500", icon: CheckCircle },
    { label: "Overdue", value: "0", color: "bg-red-500", icon: AlertCircle },
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [deletingInvoiceId, setDeletingInvoiceId] = useState<string | null>(null);
  const [paymentInvoice, setPaymentInvoice] = useState<Invoice | null>(null);
  const [refundInvoice, setRefundInvoice] = useState<Invoice | null>(null);

  const [formData, setFormData] = useState({
    bookingId: "",
    guestId: "",
    guestName: "",
    roomNumber: "",
    issueDate: new Date().toISOString().split("T")[0],
    dueDate: "",
    items: [{ description: "", quantity: 1, unitPrice: 0, amount: 0 }],
    taxRate: 13,
    discount: 0,
    currency: "USD",
    notes: "",
  });

  const [paymentData, setPaymentData] = useState({
    amount: 0,
    paymentDate: new Date().toISOString().split("T")[0],
    paymentMethod: "cash" as "cash" | "card" | "bank_transfer" | "online",
    transactionId: "",
    notes: "",
  });

  const [refundData, setRefundData] = useState({
    amount: 0,
    reason: "",
  });

  const [formSubmitting, setFormSubmitting] = useState(false);
  const [fetchingBooking, setFetchingBooking] = useState(false);
  const [fetchingGuest, setFetchingGuest] = useState(false);

  const loadBillingData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [invoiceData, statsData] = await Promise.all([
        fetchInvoices(),
        fetchBillingStats(),
      ]);

      setInvoices(invoiceData || []);
      setFilteredInvoices(invoiceData || []);

      if (statsData) {
        setStats([
          {
            label: "Total Revenue",
            value: `$${(statsData.totalRevenue ?? 0).toLocaleString()}`,
            color: "bg-green-500",
            icon: DollarSign,
          },
          {
            label: "Pending Payments",
            value: `$${(statsData.pendingPayments ?? 0).toLocaleString()}`,
            color: "bg-yellow-500",
            icon: Clock,
          },
          {
            label: "Paid Invoices",
            value: (statsData.paidInvoices ?? 0).toString(),
            color: "bg-blue-500",
            icon: CheckCircle,
          },
          {
            label: "Overdue",
            value: (statsData.overdueInvoices ?? 0).toString(),
            color: "bg-red-500",
            icon: AlertCircle,
          },
        ]);
      }
    } catch (err) {
      console.error("Error loading billing data:", err);
      setError("Failed to load billing data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBillingData();
  }, []);

  useEffect(() => {
    let result = [...invoices];
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (invoice) =>
          invoice.id.toLowerCase().includes(query) ||
          invoice.guestName.toLowerCase().includes(query) ||
          invoice.roomNumber.toLowerCase().includes(query)
      );
    }
    if (statusFilter !== "all") {
      result = result.filter((invoice) => invoice.status === statusFilter);
    }
    setFilteredInvoices(result);
  }, [invoices, searchQuery, statusFilter]);

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { description: "", quantity: 1, unitPrice: 0, amount: 0 }],
    }));
  };

  const removeItem = (index: number) => {
    if (formData.items.length > 1) {
      setFormData((prev) => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index),
      }));
    }
  };

  const calculateTotals = () => {
    const subtotal = formData.items.reduce((sum, item) => sum + item.amount, 0);
    const taxAmount = (subtotal * formData.taxRate) / 100;
    const total = subtotal + taxAmount - formData.discount;
    return { subtotal, taxAmount, total };
  };

  const openNewModal = () => {
    setEditingInvoice(null);
    setFormData({
      bookingId: "",
      guestId: "",
      guestName: "",
      roomNumber: "",
      issueDate: new Date().toISOString().split("T")[0],
      dueDate: "",
      items: [{ description: "", quantity: 1, unitPrice: 0, amount: 0 }],
      taxRate: 13,
      discount: 0,
      currency: "USD",
      notes: "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setFormData({
      bookingId: invoice.bookingId,
      guestId: invoice.guestId,
      guestName: invoice.guestName,
      roomNumber: invoice.roomNumber,
      issueDate: invoice.issueDate,
      dueDate: invoice.dueDate,
      items: invoice.items.map((item) => ({
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        amount: item.amount,
      })),
      taxRate: invoice.taxRate,
      discount: invoice.discount,
      currency: invoice.currency,
      notes: invoice.notes || "",
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingInvoice(null);
  };

  const openViewModal = (invoice: Invoice) => {
    setViewingInvoice(invoice);
    setIsViewModalOpen(true);
  };

  const openPaymentModal = (invoice: Invoice) => {
    setPaymentInvoice(invoice);
    setPaymentData({
      amount: invoice.balanceDue,
      paymentDate: new Date().toISOString().split("T")[0],
      paymentMethod: "cash",
      transactionId: "",
      notes: "",
    });
    setIsPaymentModalOpen(true);
  };

  const openRefundModal = (invoice: Invoice) => {
    setRefundInvoice(invoice);
    setRefundData({
      amount: 0,
      reason: "",
    });
    setIsRefundModalOpen(true);
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "taxRate" || name === "discount" ? parseFloat(value) || 0 : value,
    }));
  };

  // Auto-fetch booking details when Booking ID is entered
  const handleBookingIdBlur = async () => {
    const bookingId = formData.bookingId.trim();
    if (!bookingId) return;

    setFetchingBooking(true);
    try {
      const booking = await fetchBookingById(bookingId);
      if (booking) {
        setFormData((prev) => ({
          ...prev,
          guestId: booking.guestId || prev.guestId,
          guestName: booking.guestName || prev.guestName,
          roomNumber: String(booking.room || prev.roomNumber),
        }));
      }
    } catch (err) {
      console.warn("Could not fetch booking details:", err);
    } finally {
      setFetchingBooking(false);
    }
  };

  // Auto-fetch guest details when Guest ID is entered
  const handleGuestIdBlur = async () => {
    const guestId = formData.guestId.trim();
    if (!guestId || formData.guestName) return; // Don't overwrite if name already filled

    setFetchingGuest(true);
    try {
      const guests = await fetchGuests();
      const guest = guests.find((g) => g.id === guestId);
      if (guest) {
        setFormData((prev) => ({
          ...prev,
          guestName: guest.name || prev.guestName,
        }));
      }
    } catch (err) {
      console.warn("Could not fetch guest details:", err);
    } finally {
      setFetchingGuest(false);
    }
  };

  const handleItemChange = (
    index: number,
    field: string,
    value: string | number
  ) => {
    setFormData((prev) => {
      const newItems = [...prev.items];
      newItems[index] = {
        ...newItems[index],
        [field]: field === "quantity" || field === "unitPrice" ? parseFloat(value as string) || 0 : value,
      };
      // Recalculate amount
      newItems[index].amount = newItems[index].quantity * newItems[index].unitPrice;
      return { ...prev, items: newItems };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    try {
      if (editingInvoice) {
        await updateInvoice(editingInvoice.id, {
          items: formData.items,
          taxRate: formData.taxRate,
          discount: formData.discount,
          dueDate: formData.dueDate,
          notes: formData.notes,
        });
      } else {
        await createInvoice({
          bookingId: formData.bookingId,
          guestId: formData.guestId,
          guestName: formData.guestName,
          roomNumber: formData.roomNumber,
          issueDate: formData.issueDate,
          dueDate: formData.dueDate,
          items: formData.items,
          taxRate: formData.taxRate,
          discount: formData.discount,
          currency: formData.currency,
          notes: formData.notes,
        });
      }
      await loadBillingData();
      closeModal();
    } catch (err) {
      console.error("Error submitting form:", err);
      setError(
        editingInvoice ? "Failed to update invoice" : "Failed to create invoice"
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteClick = (invoiceId: string) => {
    setDeletingInvoiceId(invoiceId);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingInvoiceId) return;
    try {
      setFormSubmitting(true);
      await deleteInvoice(deletingInvoiceId);
      await loadBillingData();
      setIsDeleteConfirmOpen(false);
      setDeletingInvoiceId(null);
    } catch (err) {
      console.error("Error deleting invoice:", err);
      setError("Failed to delete invoice");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentInvoice) return;
    try {
      setFormSubmitting(true);
      await recordPayment(paymentInvoice.id, paymentData);
      await loadBillingData();
      setIsPaymentModalOpen(false);
      setPaymentInvoice(null);
    } catch (err) {
      console.error("Error recording payment:", err);
      setError("Failed to record payment");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleProcessRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundInvoice) return;
    try {
      setFormSubmitting(true);
      await processRefund(refundInvoice.id, refundData.amount);
      await loadBillingData();
      setIsRefundModalOpen(false);
      setRefundInvoice(null);
    } catch (err) {
      console.error("Error processing refund:", err);
      setError("Failed to process refund");
    } finally {
      setFormSubmitting(false);
    }
  };

  const getStatusBadge = (status: Invoice["status"]) => {
    const badges = {
      draft: "bg-gray-100 text-gray-700",
      sent: "bg-blue-100 text-blue-700",
      paid: "bg-green-100 text-green-700",
      partial: "bg-yellow-100 text-yellow-700",
      overdue: "bg-red-100 text-red-700",
      cancelled: "bg-gray-100 text-gray-500",
      refunded: "bg-purple-100 text-purple-700",
    };
    return badges[status] || "bg-gray-100 text-gray-700";
  };

  const formatCurrency = (amount: number, currency: string = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  if (loading) {
    return (
      <main className="flex-1 bg-gray-50 p-6 overflow-y-auto flex items-center justify-center">
        <div className="flex items-center gap-2 text-gray-500">
          <Loader className="w-5 h-5 animate-spin" />
          <span>Loading billing data...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-gray-50 p-6 overflow-y-auto">
      

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
          <button
            onClick={() => setError(null)}
            className="ml-auto p-1 hover:bg-red-100 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search invoices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-9 pr-8 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none bg-white"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="paid">Paid</option>
                <option value="partial">Partial</option>
                <option value="overdue">Overdue</option>
                <option value="cancelled">Cancelled</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
          </div>
          <button
            onClick={openNewModal}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Invoice
          </button>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                  Invoice #
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                  Guest
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                  Room
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                  Issue Date
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                  Due Date
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                  Amount
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                  Paid
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                  Status
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p>No invoices found</p>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <span className="font-medium text-gray-800">
                        {invoice.id}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-600">
                      {invoice.guestName}
                    </td>
                    <td className="py-4 px-6 text-gray-600">
                      {invoice.roomNumber}
                    </td>
                    <td className="py-4 px-6 text-gray-600">
                      {formatDate(invoice.issueDate)}
                    </td>
                    <td className="py-4 px-6 text-gray-600">
                      {formatDate(invoice.dueDate)}
                    </td>
                    <td className="py-4 px-6 font-medium text-gray-800">
                      {formatCurrency(invoice.totalAmount, invoice.currency)}
                    </td>
                    <td className="py-4 px-6 text-green-600">
                      {formatCurrency(invoice.paidAmount, invoice.currency)}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusBadge(
                          invoice.status
                        )}`}
                      >
                        {invoice.status}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openViewModal(invoice)}
                          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(invoice)}
                          className="p-2 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                          title="Edit Invoice"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {invoice.status !== "paid" && invoice.status !== "refunded" && (
                          <button
                            onClick={() => openPaymentModal(invoice)}
                            className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Record Payment"
                          >
                            <DollarSign className="w-4 h-4" />
                          </button>
                        )}
                        {invoice.paidAmount > 0 && invoice.status !== "refunded" && (
                          <button
                            onClick={() => openRefundModal(invoice)}
                            className="p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                            title="Process Refund"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteClick(invoice.id)}
                          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Invoice"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Invoice Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                {editingInvoice ? "Edit Invoice" : "Create New Invoice"}
              </h2>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Booking ID
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="bookingId"
                      value={formData.bookingId}
                      onChange={handleFormChange}
                      onBlur={handleBookingIdBlur}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="Enter booking ID to auto-fill"
                      required
                    />
                    {fetchingBooking && (
                      <Loader className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-orange-500" />
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Guest ID
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="guestId"
                      value={formData.guestId}
                      onChange={handleFormChange}
                      onBlur={handleGuestIdBlur}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="Enter guest ID to auto-fill name"
                      required
                    />
                    {fetchingGuest && (
                      <Loader className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-orange-500" />
                    )}
                  </div>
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
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Room Number
                  </label>
                  <input
                    type="text"
                    name="roomNumber"
                    value={formData.roomNumber}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    name="issueDate"
                    value={formData.issueDate}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>
              </div>

              {/* Invoice Items */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Invoice Items
                  </label>
                  <button
                    type="button"
                    onClick={addItem}
                    className="text-sm text-orange-500 hover:text-orange-600 flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add Item
                  </button>
                </div>
                <div className="space-y-3">
                  {formData.items.map((item, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-12 gap-2 items-center"
                    >
                      <div className="col-span-5">
                        <input
                          type="text"
                          placeholder="Description"
                          value={item.description}
                          onChange={(e) =>
                            handleItemChange(index, "description", e.target.value)
                          }
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                          required
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          placeholder="Qty"
                          value={item.quantity}
                          onChange={(e) =>
                            handleItemChange(index, "quantity", e.target.value)
                          }
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                          min="1"
                          required
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          placeholder="Price"
                          value={item.unitPrice}
                          onChange={(e) =>
                            handleItemChange(index, "unitPrice", e.target.value)
                          }
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>
                      <div className="col-span-2 text-right font-medium text-gray-700">
                        ${item.amount.toFixed(2)}
                      </div>
                      <div className="col-span-1">
                        {formData.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tax Rate (%)
                  </label>
                  <input
                    type="number"
                    name="taxRate"
                    value={formData.taxRate}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    min="0"
                    max="100"
                    step="0.1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Discount
                  </label>
                  <input
                    type="number"
                    name="discount"
                    value={formData.discount}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Currency
                  </label>
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="NPR">NPR</option>
                  </select>
                </div>
              </div>

              {/* Summary */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium">
                    ${calculateTotals().subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">
                    Tax ({formData.taxRate}%):
                  </span>
                  <span className="font-medium">
                    ${calculateTotals().taxAmount.toFixed(2)}
                  </span>
                </div>
                {formData.discount > 0 && (
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Discount:</span>
                    <span className="font-medium text-red-500">
                      -${formData.discount.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="text-gray-800 font-bold">Total:</span>
                  <span className="font-bold text-lg text-gray-800">
                    ${calculateTotals().total.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleFormChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Additional notes..."
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {formSubmitting && <Loader className="w-4 h-4 animate-spin" />}
                  {editingInvoice ? "Update Invoice" : "Create Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Invoice Modal */}
      {isViewModalOpen && viewingInvoice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                Invoice Details
              </h2>
              <div className="flex items-center gap-2">
                <button
                  className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Print Invoice"
                >
                  <Printer className="w-5 h-5" />
                </button>
                <button
                  className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Download PDF"
                >
                  <Download className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setIsViewModalOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">
                    {viewingInvoice.id}
                  </h3>
                  <p className="text-gray-500">
                    Issued: {formatDate(viewingInvoice.issueDate)}
                  </p>
                </div>
                <span
                  className={`px-4 py-2 rounded-full text-sm font-medium capitalize ${getStatusBadge(
                    viewingInvoice.status
                  )}`}
                >
                  {viewingInvoice.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <h4 className="text-sm font-semibold text-gray-500 mb-2">
                    BILL TO
                  </h4>
                  <p className="font-medium text-gray-800">
                    {viewingInvoice.guestName}
                  </p>
                  <p className="text-gray-600">Guest ID: {viewingInvoice.guestId}</p>
                  <p className="text-gray-600">Room: {viewingInvoice.roomNumber}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-500 mb-2">
                    DETAILS
                  </h4>
                  <p className="text-gray-600">
                    Booking ID: {viewingInvoice.bookingId}
                  </p>
                  <p className="text-gray-600">
                    Due Date: {formatDate(viewingInvoice.dueDate)}
                  </p>
                  <p className="text-gray-600">Currency: {viewingInvoice.currency}</p>
                </div>
              </div>

              <div className="border rounded-lg overflow-hidden mb-6">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                        Description
                      </th>
                      <th className="text-center py-3 px-4 text-sm font-semibold text-gray-600">
                        Qty
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">
                        Unit Price
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewingInvoice.items.map((item, index) => (
                      <tr key={index} className="border-t border-gray-100">
                        <td className="py-3 px-4 text-gray-800">
                          {item.description}
                        </td>
                        <td className="py-3 px-4 text-center text-gray-600">
                          {item.quantity}
                        </td>
                        <td className="py-3 px-4 text-right text-gray-600">
                          {formatCurrency(item.unitPrice, viewingInvoice.currency)}
                        </td>
                        <td className="py-3 px-4 text-right font-medium text-gray-800">
                          {formatCurrency(item.amount, viewingInvoice.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium">
                    {formatCurrency(viewingInvoice.subtotal, viewingInvoice.currency)}
                  </span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">
                    Tax ({viewingInvoice.taxRate}%):
                  </span>
                  <span className="font-medium">
                    {formatCurrency(viewingInvoice.taxAmount, viewingInvoice.currency)}
                  </span>
                </div>
                {viewingInvoice.discount > 0 && (
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Discount:</span>
                    <span className="font-medium text-red-500">
                      -{formatCurrency(viewingInvoice.discount, viewingInvoice.currency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-gray-200 mb-2">
                  <span className="text-gray-800 font-bold">Total:</span>
                  <span className="font-bold text-lg text-gray-800">
                    {formatCurrency(viewingInvoice.totalAmount, viewingInvoice.currency)}
                  </span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-green-600">Paid:</span>
                  <span className="font-medium text-green-600">
                    {formatCurrency(viewingInvoice.paidAmount, viewingInvoice.currency)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="text-gray-800 font-bold">Balance Due:</span>
                  <span className="font-bold text-lg text-orange-500">
                    {formatCurrency(viewingInvoice.balanceDue, viewingInvoice.currency)}
                  </span>
                </div>
              </div>

              {viewingInvoice.notes && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="text-sm font-semibold text-gray-500 mb-2">
                    NOTES
                  </h4>
                  <p className="text-gray-600">{viewingInvoice.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {isPaymentModalOpen && paymentInvoice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">Record Payment</h2>
              <button
                onClick={() => setIsPaymentModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRecordPayment} className="p-6">
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  Invoice: <span className="font-medium">{paymentInvoice.id}</span>
                </p>
                <p className="text-sm text-gray-600">
                  Balance Due:{" "}
                  <span className="font-medium text-orange-500">
                    {formatCurrency(paymentInvoice.balanceDue, paymentInvoice.currency)}
                  </span>
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Amount
                  </label>
                  <input
                    type="number"
                    value={paymentData.amount}
                    onChange={(e) =>
                      setPaymentData((prev) => ({
                        ...prev,
                        amount: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    min="0"
                    max={paymentInvoice.balanceDue}
                    step="0.01"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Date
                  </label>
                  <input
                    type="date"
                    value={paymentData.paymentDate}
                    onChange={(e) =>
                      setPaymentData((prev) => ({
                        ...prev,
                        paymentDate: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentData.paymentMethod}
                    onChange={(e) =>
                      setPaymentData((prev) => ({
                        ...prev,
                        paymentMethod: e.target.value as typeof paymentData.paymentMethod,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="online">Online Payment</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Transaction ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={paymentData.transactionId}
                    onChange={(e) =>
                      setPaymentData((prev) => ({
                        ...prev,
                        transactionId: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Transaction reference"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={paymentData.notes}
                    onChange={(e) =>
                      setPaymentData((prev) => ({
                        ...prev,
                        notes: e.target.value,
                      }))
                    }
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Payment notes..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {formSubmitting && <Loader className="w-4 h-4 animate-spin" />}
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Refund Modal */}
      {isRefundModalOpen && refundInvoice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">Process Refund</h2>
              <button
                onClick={() => setIsRefundModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleProcessRefund} className="p-6">
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  Invoice: <span className="font-medium">{refundInvoice.id}</span>
                </p>
                <p className="text-sm text-gray-600">
                  Amount Paid:{" "}
                  <span className="font-medium text-green-500">
                    {formatCurrency(refundInvoice.paidAmount, refundInvoice.currency)}
                  </span>
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Refund Amount
                  </label>
                  <input
                    type="number"
                    value={refundData.amount}
                    onChange={(e) =>
                      setRefundData((prev) => ({
                        ...prev,
                        amount: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    min="0"
                    max={refundInvoice.paidAmount}
                    step="0.01"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reason for Refund
                  </label>
                  <textarea
                    value={refundData.reason}
                    onChange={(e) =>
                      setRefundData((prev) => ({
                        ...prev,
                        reason: e.target.value,
                      }))
                    }
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Explain the reason for this refund..."
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsRefundModalOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {formSubmitting && <Loader className="w-4 h-4 animate-spin" />}
                  Process Refund
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-red-100 rounded-full">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">Delete Invoice</h3>
                <p className="text-gray-500">
                  Are you sure you want to delete this invoice? This action cannot
                  be undone.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setIsDeleteConfirmOpen(false);
                  setDeletingInvoiceId(null);
                }}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={formSubmitting}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {formSubmitting && <Loader className="w-4 h-4 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Billing;
