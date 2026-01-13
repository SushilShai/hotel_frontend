import {
  Coffee,
  Search,
  Filter,
  Eye,
  Trash2,
  X,
  Loader,
  Plus,
  Clock,
  CheckCircle,
  DollarSign,
  ChefHat,
  Truck,
  CreditCard,
  Receipt,
} from "lucide-react";
import { useState, useEffect } from "react";
import {
  fetchCafeOrders,
  fetchCafeStats,
  createCafeOrder,
  updateOrderStatus,
  deleteCafeOrder,
  processPayment,
} from "../services/cafeService";
import { fetchFoodItems } from "../services/foodService";
import { fetchTables } from "../services/tableService";
import type { CafeOrder, OrderItem } from "../services/cafeService";
import type { FoodItem } from "../services/foodService";
import type { Table } from "../services/tableService";

const Cafe = () => {
  const [orders, setOrders] = useState<CafeOrder[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<CafeOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [stats, setStats] = useState([
    { label: "Pending", value: "0", color: "bg-yellow-500", icon: Clock },
    { label: "Preparing", value: "0", color: "bg-blue-500", icon: ChefHat },
    { label: "Completed", value: "0", color: "bg-green-500", icon: CheckCircle },
    { label: "Today's Revenue", value: "$0", color: "bg-purple-500", icon: DollarSign },
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<CafeOrder | null>(null);
  const [payingOrder, setPayingOrder] = useState<CafeOrder | null>(null);
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [formData, setFormData] = useState<{
    tableId: string;
    orderType: 'dine_in' | 'takeaway' | 'room_service';
    roomNumber: string;
    customerName: string;
    items: { foodItemId: string; quantity: number; notes: string }[];
    discount: number;
    notes: string;
  }>({
    tableId: "",
    orderType: "dine_in",
    roomNumber: "",
    customerName: "",
    items: [],
    discount: 0,
    notes: "",
  });
  const [formSubmitting, setFormSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [orderData, statsData, foodData, tableData] = await Promise.all([
        fetchCafeOrders(),
        fetchCafeStats(),
        fetchFoodItems(),
        fetchTables(),
      ]);

      setOrders(orderData);
      setFilteredOrders(orderData);
      setFoodItems(foodData.filter(f => f.isAvailable));
      setTables(tableData.filter(t => t.status !== 'cleaning'));

      setStats([
        { label: "Pending", value: (statsData?.pendingOrders ?? 0).toString(), color: "bg-yellow-500", icon: Clock },
        { label: "Preparing", value: (statsData?.preparingOrders ?? 0).toString(), color: "bg-blue-500", icon: ChefHat },
        { label: "Completed", value: (statsData?.completedToday ?? 0).toString(), color: "bg-green-500", icon: CheckCircle },
        { label: "Today's Revenue", value: `$${Number(statsData?.todayRevenue ?? 0).toFixed(2)}`, color: "bg-purple-500", icon: DollarSign },
      ]);
    } catch (err) {
      console.error("Error loading cafe data:", err);
      setError("Failed to load cafe data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    let result = [...orders];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (order) =>
          (order.id || '').toLowerCase().includes(query) ||
          (order.tableNumber || '').toLowerCase().includes(query) ||
          (order.customerName || '').toLowerCase().includes(query) ||
          (order.roomNumber || '').toLowerCase().includes(query)
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((order) => order.status === statusFilter);
    }

    if (typeFilter !== "all") {
      result = result.filter((order) => order.orderType === typeFilter);
    }

    setFilteredOrders(result);
  }, [orders, searchQuery, statusFilter, typeFilter]);

  const openNewOrderModal = () => {
    setFormData({
      tableId: "",
      orderType: "dine_in",
      roomNumber: "",
      customerName: "",
      items: [{ foodItemId: "", quantity: 1, notes: "" }],
      discount: 0,
      notes: "",
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormSubmitting(false);
  };

  const openViewModal = (order: CafeOrder) => {
    setViewingOrder(order);
    setIsViewModalOpen(true);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setViewingOrder(null);
  };

  const openPaymentModal = (order: CafeOrder) => {
    setPayingOrder(order);
    setIsPaymentModalOpen(true);
  };

  const closePaymentModal = () => {
    setIsPaymentModalOpen(false);
    setPayingOrder(null);
  };

  const addItemToOrder = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { foodItemId: "", quantity: 1, notes: "" }],
    });
  };

  const removeItemFromOrder = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const updateOrderItem = (index: number, field: string, value: string | number) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const calculateTotal = () => {
    let subtotal = 0;
    formData.items.forEach((item) => {
      const food = foodItems.find((f) => f.id === item.foodItemId);
      if (food) {
        subtotal += food.price * item.quantity;
      }
    });
    const tax = subtotal * 0.13; // 13% tax
    const total = subtotal + tax - formData.discount;
    return { subtotal, tax, total };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);

    try {
      calculateTotal(); // Calculate for validation
      const table = tables.find((t) => t.id === formData.tableId);
      const orderItems: OrderItem[] = formData.items
        .filter((item) => item.foodItemId)
        .map((item) => {
          const food = foodItems.find((f) => f.id === item.foodItemId)!;
          return {
            foodItemId: item.foodItemId,
            foodItemName: food.name,
            quantity: item.quantity,
            price: food.price,
            notes: item.notes,
          };
        });

      await createCafeOrder({
        tableId: formData.tableId,
        tableNumber: table?.tableNumber || "",
        items: orderItems,
        status: "pending",
        orderType: formData.orderType,
        roomNumber: formData.roomNumber,
        customerName: formData.customerName,
        discount: formData.discount,
        paymentStatus: "unpaid",
        notes: formData.notes,
      });

      closeModal();
      loadData();
    } catch (err) {
      console.error("Error creating order:", err);
      setError("Failed to create order. Please try again.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleStatusChange = async (orderId: string, status: CafeOrder['status']) => {
    try {
      await updateOrderStatus(orderId, status);
      loadData();
    } catch (err) {
      console.error("Error updating order status:", err);
      setError("Failed to update order status. Please try again.");
    }
  };

  const handlePayment = async (paymentMethod: CafeOrder['paymentMethod']) => {
    if (!payingOrder) return;

    try {
      await processPayment(payingOrder.id, paymentMethod);
      closePaymentModal();
      loadData();
    } catch (err) {
      console.error("Error processing payment:", err);
      setError("Failed to process payment. Please try again.");
    }
  };

  const handleDelete = async (orderId: string) => {
    if (!confirm("Are you sure you want to cancel this order?")) return;

    try {
      await deleteCafeOrder(orderId);
      loadData();
    } catch (err) {
      console.error("Error deleting order:", err);
      setError("Failed to cancel order. Please try again.");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "preparing":
        return "bg-blue-100 text-blue-700";
      case "ready":
        return "bg-purple-100 text-purple-700";
      case "served":
        return "bg-teal-100 text-teal-700";
      case "completed":
        return "bg-green-100 text-green-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getOrderTypeIcon = (type: string) => {
    switch (type) {
      case "dine_in":
        return <Coffee size={14} />;
      case "takeaway":
        return <Truck size={14} />;
      case "room_service":
        return <Receipt size={14} />;
      default:
        return <Coffee size={14} />;
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <Loader className="animate-spin text-orange-500" size={32} />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto bg-gray-50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Cafe & Restaurant</h1>
          <p className="text-gray-500 text-sm">Manage orders and service</p>
        </div>
        <button
          onClick={openNewOrderModal}
          className="flex items-center gap-2 bg-linear-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all"
        >
          <Plus size={18} />
          New Order
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center`}>
                <stat.icon className="text-white" size={20} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search orders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="preparing">Preparing</option>
              <option value="ready">Ready</option>
              <option value="served">Served</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All Types</option>
              <option value="dine_in">Dine In</option>
              <option value="takeaway">Takeaway</option>
              <option value="room_service">Room Service</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredOrders.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-800">{String(order.id || '').trim() || 'N/A'}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(order.status)}`}>
                      {order.status || 'pending'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                    {getOrderTypeIcon(order.orderType)}
                    <span className="capitalize">{(order.orderType || 'dine_in').replace('_', ' ')}</span>
                    {String(order.tableNumber || '').trim() && <span>• {String(order.tableNumber || '').trim()}</span>}
                    {String(order.roomNumber || '').trim() && <span>• Room {String(order.roomNumber || '').trim()}</span>}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-orange-600">${Number(order.total || 0).toFixed(2)}</p>
                  <span className={`text-xs ${
                    order.paymentStatus === 'paid' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {order.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                  </span>
                </div>
              </div>

              <div className="space-y-1 mb-3">
                {(order.items || []).slice(0, 3).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{item.quantity || 1}x {String(item.foodItemName || '').trim() || 'Item'}</span>
                    <span className="text-gray-500">${(Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2)}</span>
                  </div>
                ))}
                {(order.items || []).length > 3 && (
                  <p className="text-sm text-gray-400">+{order.items.length - 3} more items</p>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                <span>Ordered at {order.createdAt ? formatTime(order.createdAt) : 'N/A'}</span>
                {String(order.servedBy || '').trim() && <span>By: {String(order.servedBy || '').trim()}</span>}
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                <button
                  onClick={() => openViewModal(order)}
                  className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Eye size={14} />
                  View
                </button>
                {order.status !== 'completed' && order.status !== 'cancelled' && (
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value as CafeOrder['status'])}
                    className="flex-1 px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="preparing">Preparing</option>
                    <option value="ready">Ready</option>
                    <option value="served">Served</option>
                    <option value="completed">Complete</option>
                  </select>
                )}
                {order.paymentStatus !== 'paid' && order.status !== 'cancelled' && (
                  <button
                    onClick={() => openPaymentModal(order)}
                    className="flex items-center justify-center gap-1 px-3 py-1.5 text-sm text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                  >
                    <CreditCard size={14} />
                  </button>
                )}
                {order.status === 'pending' && (
                  <button
                    onClick={() => handleDelete(order.id)}
                    className="flex items-center justify-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <div className="text-center py-12">
          <Coffee className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500">No orders found matching your criteria</p>
        </div>
      )}

      {/* New Order Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto py-8">
          <div className="bg-white rounded-xl w-full max-w-2xl mx-4 shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">New Order</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Order Type
                  </label>
                  <select
                    value={formData.orderType}
                    onChange={(e) => setFormData({ ...formData, orderType: e.target.value as typeof formData.orderType })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    required
                  >
                    <option value="dine_in">Dine In</option>
                    <option value="takeaway">Takeaway</option>
                    <option value="room_service">Room Service</option>
                  </select>
                </div>
                
                {formData.orderType === 'dine_in' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Table
                    </label>
                    <select
                      value={formData.tableId}
                      onChange={(e) => setFormData({ ...formData, tableId: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      required
                    >
                      <option value="">Select Table</option>
                      {tables.map((table) => (
                        <option key={table.id} value={table.id}>
                          {table.tableNumber} - {table.section} ({table.capacity} seats)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {formData.orderType === 'room_service' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Room Number
                    </label>
                    <input
                      type="text"
                      value={formData.roomNumber}
                      onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="e.g., 305"
                      required
                    />
                  </div>
                )}

                {formData.orderType === 'takeaway' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Customer Name
                    </label>
                    <input
                      type="text"
                      value={formData.customerName}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="Customer name"
                      required
                    />
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Order Items
                  </label>
                  <button
                    type="button"
                    onClick={addItemToOrder}
                    className="text-sm text-orange-600 hover:text-orange-700"
                  >
                    + Add Item
                  </button>
                </div>
                <div className="space-y-2">
                  {formData.items.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <select
                        value={item.foodItemId}
                        onChange={(e) => updateOrderItem(index, 'foodItemId', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                        required
                      >
                        <option value="">Select Item</option>
                        {foodItems.map((food) => (
                          <option key={food.id} value={food.id}>
                            {food.name} - ${Number(food.price || 0).toFixed(2)}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateOrderItem(index, 'quantity', parseInt(e.target.value))}
                        className="w-20 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                        required
                      />
                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) => updateOrderItem(index, 'notes', e.target.value)}
                        className="w-32 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                        placeholder="Notes"
                      />
                      {formData.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItemFromOrder(index)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Discount ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Order Notes
                  </label>
                  <input
                    type="text"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Special instructions"
                  />
                </div>
              </div>

              {/* Order Summary */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-800 mb-2">Order Summary</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">${Number(calculateTotal().subtotal || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax (13%)</span>
                    <span className="font-medium">${Number(calculateTotal().tax || 0).toFixed(2)}</span>
                  </div>
                  {(formData.discount || 0) > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-${Number(formData.discount || 0).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-gray-200">
                    <span className="font-semibold text-gray-800">Total</span>
                    <span className="font-bold text-orange-600">${Number(calculateTotal().total || 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting || formData.items.every(i => !i.foodItemId)}
                  className="flex-1 px-4 py-2 bg-linear-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50"
                >
                  {formSubmitting ? "Creating..." : "Create Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Order Modal */}
      {isViewModalOpen && viewingOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-md mx-4 shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">Order Details</h2>
              <button onClick={closeViewModal} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-800">{String(viewingOrder.id || '').trim() || 'N/A'}</h3>
                  <p className="text-sm text-gray-500 capitalize">
                    {(viewingOrder.orderType || 'dine_in').replace('_', ' ')}
                    {String(viewingOrder.tableNumber || '').trim() && ` • ${String(viewingOrder.tableNumber || '').trim()}`}
                    {String(viewingOrder.roomNumber || '').trim() && ` • Room ${String(viewingOrder.roomNumber || '').trim()}`}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(viewingOrder.status)}`}>
                  {viewingOrder.status || 'pending'}
                </span>
              </div>

              <div className="border-t border-b border-gray-100 py-3 space-y-2">
                {(viewingOrder.items || []).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-800">{item.quantity || 1}x {String(item.foodItemName || '').trim() || 'Item'}</p>
                      {String(item.notes || '').trim() && <p className="text-xs text-gray-500">{String(item.notes || '').trim()}</p>}
                    </div>
                    <span className="text-gray-600">${(Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span>${Number(viewingOrder.subtotal || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax</span>
                  <span>${Number(viewingOrder.tax || 0).toFixed(2)}</span>
                </div>
                {(viewingOrder.discount || 0) > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-${Number(viewingOrder.discount || 0).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-gray-200 font-semibold">
                  <span>Total</span>
                  <span className="text-orange-600">${Number(viewingOrder.total || 0).toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm text-gray-500">
                <span>Payment: <span className={viewingOrder.paymentStatus === 'paid' ? 'text-green-600' : 'text-red-600'}>
                  {viewingOrder.paymentStatus === 'paid' ? `Paid (${viewingOrder.paymentMethod || 'N/A'})` : 'Unpaid'}
                </span></span>
                <span>Created: {viewingOrder.createdAt ? formatTime(viewingOrder.createdAt) : 'N/A'}</span>
              </div>

              <button
                onClick={closeViewModal}
                className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {isPaymentModalOpen && payingOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-sm mx-4 shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">Process Payment</h2>
              <button onClick={closePaymentModal} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-800">${Number(payingOrder.total || 0).toFixed(2)}</p>
                <p className="text-sm text-gray-500">{String(payingOrder.id || '').trim() || 'Order'}</p>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">Select Payment Method</p>
                {(['cash', 'card', 'room_charge', 'online'] as const).map((method) => (
                  <button
                    key={method}
                    onClick={() => handlePayment(method as CafeOrder['paymentMethod'])}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg text-left capitalize hover:bg-gray-50 flex items-center gap-3"
                  >
                    <CreditCard size={18} className="text-gray-400" />
                    {method.replace('_', ' ')}
                  </button>
                ))}
              </div>

              <button
                onClick={closePaymentModal}
                className="w-full px-4 py-2 text-gray-500 hover:text-gray-700"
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

export default Cafe;
