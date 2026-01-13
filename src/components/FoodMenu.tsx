import {
  UtensilsCrossed,
  Search,
  Filter,
  Edit,
  Trash2,
  X,
  Loader,
  Plus,
  Leaf,
  Flame,
  Clock,
  Check,
  XCircle,
  Coffee,
} from "lucide-react";
import { useState, useEffect } from "react";
import {
  fetchFoodItems,
  fetchFoodStats,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
  toggleFoodAvailability,
} from "../services/foodService";
import type { FoodItem } from "../services/foodService";

const FoodMenu = () => {
  const [foodItems, setFoodItems] = useState<FoodItem[]>([
    {
      id: "1",
      name: "Dal Bhat",
      description: "Traditional Nepali meal with lentil soup, rice, and vegetables.",
      price: 3.5,
      category: "main_course",
      isAvailable: true,
      isVegetarian: true,
      isVegan: false,
      isGlutenFree: true,
      spiceLevel: "mild",
      preparationTime: 25,
      calories: 400,
    },
    {
      id: "2",
      name: "Momo",
      description: "Steamed dumplings filled with vegetables or meat, served with spicy chutney.",
      price: 2.5,
      category: "snack",
      isAvailable: true,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: false,
      spiceLevel: "medium",
      preparationTime: 20,
      calories: 250,
    },
    {
      id: "3",
      name: "Sel Roti",
      description: "Crispy rice flour doughnut, popular during Nepali festivals.",
      price: 1.5,
      category: "breakfast",
      isAvailable: true,
      isVegetarian: true,
      isVegan: true,
      isGlutenFree: true,
      spiceLevel: "none",
      preparationTime: 15,
      calories: 180,
    },
    {
      id: "4",
      name: "Gundruk",
      description: "Fermented leafy green vegetable soup, a staple in rural Nepal.",
      price: 2.0,
      category: "soup",
      isAvailable: true,
      isVegetarian: true,
      isVegan: true,
      isGlutenFree: true,
      spiceLevel: "mild",
      preparationTime: 18,
      calories: 90,
    },
    {
      id: "5",
      name: "Chatamari",
      description: "Newari rice crepe topped with meat, egg, or vegetables.",
      price: 2.8,
      category: "snack",
      isAvailable: true,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: true,
      spiceLevel: "medium",
      preparationTime: 15,
      calories: 220,
    },
    {
      id: "6",
      name: "Yomari",
      description: "Sweet steamed dumpling made from rice flour and filled with jaggery.",
      price: 1.8,
      category: "dessert",
      isAvailable: true,
      isVegetarian: true,
      isVegan: false,
      isGlutenFree: true,
      spiceLevel: "none",
      preparationTime: 20,
      calories: 150,
    },
  ]);
  const [filteredItems, setFilteredItems] = useState<FoodItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [stats, setStats] = useState([
    { label: "Total Items", value: "0", color: "bg-blue-500", icon: UtensilsCrossed },
    { label: "Available", value: "0", color: "bg-green-500", icon: Check },
    { label: "Vegetarian", value: "0", color: "bg-emerald-500", icon: Leaf },
    { label: "Categories", value: "0", color: "bg-purple-500", icon: Coffee },
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FoodItem | null>(null);
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    price: number;
    category: FoodItem['category'];
    isAvailable: boolean;
    isVegetarian: boolean;
    isVegan: boolean;
    isGlutenFree: boolean;
    spiceLevel: FoodItem['spiceLevel'];
    preparationTime: number;
    calories: number;
  }>({
    name: "",
    description: "",
    price: 0,
    category: "main_course",
    isAvailable: true,
    isVegetarian: false,
    isVegan: false,
    isGlutenFree: false,
    spiceLevel: "none",
    preparationTime: 15,
    calories: 0,
  });
  const [formSubmitting, setFormSubmitting] = useState(false);

  const categories = [
    { value: 'appetizer', label: 'Appetizers' },
    { value: 'main_course', label: 'Main Course' },
    { value: 'dessert', label: 'Desserts' },
    { value: 'beverage', label: 'Beverages' },
    { value: 'snack', label: 'Snacks' },
    { value: 'breakfast', label: 'Breakfast' },
    { value: 'soup', label: 'Soups' },
    { value: 'salad', label: 'Salads' },
  ];

  const loadFoodData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [itemData, statsData] = await Promise.all([
        fetchFoodItems(),
        fetchFoodStats(),
      ]);

      setFoodItems(itemData);
      setFilteredItems(itemData);

      setStats([
        { label: "Total Items", value: (statsData?.totalItems ?? 0).toString(), color: "bg-blue-500", icon: UtensilsCrossed },
        { label: "Available", value: (statsData?.availableItems ?? 0).toString(), color: "bg-green-500", icon: Check },
        { label: "Vegetarian", value: (statsData?.vegetarianItems ?? 0).toString(), color: "bg-emerald-500", icon: Leaf },
        { label: "Categories", value: (statsData?.categories ?? 0).toString(), color: "bg-purple-500", icon: Coffee },
      ]);
    } catch (err) {
      console.error("Error loading food data:", err);
      setError("Failed to load menu data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFoodData();
  }, []);

  useEffect(() => {
    let result = [...foodItems];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query)
      );
    }

    if (categoryFilter !== "all") {
      result = result.filter((item) => item.category === categoryFilter);
    }

    if (availabilityFilter !== "all") {
      result = result.filter((item) => 
        availabilityFilter === "available" ? item.isAvailable : !item.isAvailable
      );
    }

    setFilteredItems(result);
  }, [foodItems, searchQuery, categoryFilter, availabilityFilter]);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: "",
      description: "",
      price: 0,
      category: "main_course",
      isAvailable: true,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: false,
      spiceLevel: "none",
      preparationTime: 15,
      calories: 0,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: FoodItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      isAvailable: item.isAvailable,
      isVegetarian: item.isVegetarian,
      isVegan: item.isVegan,
      isGlutenFree: item.isGlutenFree,
      spiceLevel: item.spiceLevel,
      preparationTime: item.preparationTime,
      calories: item.calories || 0,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormSubmitting(false);
  };

  const openDeleteConfirm = (itemId: string) => {
    setDeletingItemId(itemId);
    setIsDeleteConfirmOpen(true);
  };

  const closeDeleteConfirm = () => {
    setIsDeleteConfirmOpen(false);
    setDeletingItemId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);

    try {
      if (editingItem) {
        await updateFoodItem(editingItem.id, formData);
      } else {
        await createFoodItem(formData);
      }
      closeModal();
      loadFoodData();
    } catch (err) {
      console.error("Error saving food item:", err);
      setError("Failed to save menu item. Please try again.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingItemId) return;

    try {
      await deleteFoodItem(deletingItemId);
      closeDeleteConfirm();
      loadFoodData();
    } catch (err) {
      console.error("Error deleting food item:", err);
      setError("Failed to delete menu item. Please try again.");
    }
  };

  const handleToggleAvailability = async (item: FoodItem) => {
    try {
      await toggleFoodAvailability(item.id, !item.isAvailable);
      loadFoodData();
    } catch (err) {
      console.error("Error toggling availability:", err);
      setError("Failed to update availability. Please try again.");
    }
  };

  const getSpiceLevelColor = (level: string) => {
    switch (level) {
      case "none":
        return "text-gray-400";
      case "mild":
        return "text-yellow-500";
      case "medium":
        return "text-orange-500";
      case "hot":
        return "text-red-500";
      case "extra_hot":
        return "text-red-700";
      default:
        return "text-gray-400";
    }
  };

  const getCategoryLabel = (category: string) => {
    return categories.find(c => c.value === category)?.label || category;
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
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-linear-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all"
        >
          <Plus size={18} />
          Add Item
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
              placeholder="Search menu items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">All Items</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>
        </div>
      </div>

      {/* Food Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow ${
              !item.isAvailable ? 'opacity-75' : ''
            }`}
          >
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-800">{item.name}</h3>
                    {!item.isAvailable && (
                      <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs rounded-full">
                        Unavailable
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{item.description}</p>
                </div>
                <p className="text-lg font-bold text-orange-600">${Number(item.price || 0).toFixed(2)}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                  {getCategoryLabel(item.category)}
                </span>
                {item.isVegetarian && (
                  <span className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-600 text-xs rounded-full">
                    <Leaf size={12} />
                    Veg
                  </span>
                )}
                {item.isVegan && (
                  <span className="px-2 py-1 bg-emerald-100 text-emerald-600 text-xs rounded-full">
                    Vegan
                  </span>
                )}
                {item.isGlutenFree && (
                  <span className="px-2 py-1 bg-amber-100 text-amber-600 text-xs rounded-full">
                    GF
                  </span>
                )}
                {item.spiceLevel !== 'none' && (
                  <span className={`flex items-center gap-1 ${getSpiceLevelColor(item.spiceLevel)}`}>
                    <Flame size={14} />
                    <span className="text-xs capitalize">{item.spiceLevel.replace('_', ' ')}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                <div className="flex items-center gap-1">
                  <Clock size={14} />
                  <span>{item.preparationTime} min</span>
                </div>
                {item.calories && (
                  <div className="flex items-center gap-1">
                    <span>{item.calories} cal</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                <button
                  onClick={() => handleToggleAvailability(item)}
                  className={`flex-1 flex items-center justify-center gap-1 px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    item.isAvailable
                      ? 'text-red-600 hover:bg-red-50'
                      : 'text-green-600 hover:bg-green-50'
                  }`}
                >
                  {item.isAvailable ? (
                    <>
                      <XCircle size={14} />
                      Mark Unavailable
                    </>
                  ) : (
                    <>
                      <Check size={14} />
                      Mark Available
                    </>
                  )}
                </button>
                <button
                  onClick={() => openEditModal(item)}
                  className="flex items-center justify-center gap-1 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Edit size={14} />
                </button>
                <button
                  onClick={() => openDeleteConfirm(item.id)}
                  className="flex items-center justify-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-12">
          <UtensilsCrossed className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500">No menu items found matching your criteria</p>
        </div>
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto py-8">
          <div className="bg-white rounded-xl w-full max-w-lg mx-4 shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">
                {editingItem ? "Edit Menu Item" : "Add New Menu Item"}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Item Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., Grilled Salmon"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Describe the dish..."
                  rows={2}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as FoodItem['category'] })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prep Time (min)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.preparationTime}
                    onChange={(e) => setFormData({ ...formData, preparationTime: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Calories
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.calories}
                    onChange={(e) => setFormData({ ...formData, calories: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Spice Level
                </label>
                <select
                  value={formData.spiceLevel}
                  onChange={(e) => setFormData({ ...formData, spiceLevel: e.target.value as FoodItem['spiceLevel'] })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="none">None</option>
                  <option value="mild">Mild</option>
                  <option value="medium">Medium</option>
                  <option value="hot">Hot</option>
                  <option value="extra_hot">Extra Hot</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Dietary Options
                </label>
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isVegetarian}
                      onChange={(e) => setFormData({ ...formData, isVegetarian: e.target.checked })}
                      className="w-4 h-4 text-orange-500 rounded focus:ring-orange-500"
                    />
                    <span className="text-sm text-gray-600">Vegetarian</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isVegan}
                      onChange={(e) => setFormData({ ...formData, isVegan: e.target.checked })}
                      className="w-4 h-4 text-orange-500 rounded focus:ring-orange-500"
                    />
                    <span className="text-sm text-gray-600">Vegan</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isGlutenFree}
                      onChange={(e) => setFormData({ ...formData, isGlutenFree: e.target.checked })}
                      className="w-4 h-4 text-orange-500 rounded focus:ring-orange-500"
                    />
                    <span className="text-sm text-gray-600">Gluten Free</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isAvailable}
                      onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                      className="w-4 h-4 text-orange-500 rounded focus:ring-orange-500"
                    />
                    <span className="text-sm text-gray-600">Available</span>
                  </label>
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
                  disabled={formSubmitting}
                  className="flex-1 px-4 py-2 bg-linear-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50"
                >
                  {formSubmitting ? "Saving..." : editingItem ? "Update" : "Add Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-sm mx-4 shadow-xl p-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="text-red-600" size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Delete Menu Item</h3>
              <p className="text-gray-500 mb-6">Are you sure you want to delete this item from the menu? This action cannot be undone.</p>
              <div className="flex gap-3">
                <button
                  onClick={closeDeleteConfirm}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FoodMenu;
