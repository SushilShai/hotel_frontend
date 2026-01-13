// ...existing code...


export interface Role {
  id: number;
  name: string;
}

export interface User {
  id: number;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  created_at: string;
  updated_at: string;
  last_login: string;
}

export interface BusinessType {
  id: number;
  name: string;
}

export interface Business {
  id: number;
  owner_id: number;
  name: string;
  phone: string;
  address: string;
  type_id: number;
  created_at: string;
  updated_at: string;
}

export interface Staff {
  id: number;
  business_id: number;
  role_id: number;
  shift_id: number;
  status_id: number;
  name: string;
  phone: string;
  password_hash: string;
  created_at: string;
  updated_at: string;
}

export interface Shift {
  id: number;
  name: string;
}

export interface StaffStatus {
  id: number;
  name: string;
}

export interface RoomType {
  id: number;
  name: string;
}

export interface RoomStatus {
  id: number;
  name: string;
}

export interface Room {
  id: number;
  business_id: number;
  type_id: number;
  capacity: number;
  price: number;
  floor: string | number;
  status_id: number;
  created_at: string;
  updated_at: string;
  // Optional frontend fields for compatibility
  type?: string;
  status?: string;
  amenities?: string;
}

export interface Amenity {
  id: number;
  name: string;
}

export interface RoomAmenity {
  id: number;
  room_id: number;
  amenity_id: number;
}

export interface GuestStatus {
  id: number;
  name: string;
}

export interface VerifyStatus {
  id: number;
  status: string;
}

export interface Guest {
  id: number;
  business_id: number;
  first_name: string;
  last_name: string;
  phone: string;
  verified_id: number;
  status_id: number;
  created_at: string;
  updated_at: string;
}

export interface BookingStatus {
  id: number;
  name: string;
}

export interface Booking {
  id: number;
  business_id: number;
  guest_id: number;
  room_id: number;
  check_in: string;
  check_in_time: string;
  check_out: string;
  check_out_time: string;
  nights: number;
  status_id: number;
  amount: number;
  created_at: string;
  updated_at: string;
}

export interface PaymentStatus {
  id: number;
  name: string;
}

export interface PaymentMethod {
  id: number;
  name: string;
}

export interface Payment {
  id: number;
  booking_id: number;
  order_id: number;
  method_id: number;
  amount: number;
  paid_at: string;
  status_id: number;
  is_advance: boolean;
  created_at: string;
  updated_at: string;
}

export interface InvoiceStatus {
  id: number;
  name: string;
}

export interface Invoice {
  id: number;
  business_id: number;
  booking_id: number;
  guest_id: number;
  room_id: number;
  check_in: string;
  check_out: string;
  nights: number;
  room_charges: number;
  additional_charges: number;
  discount: number;
  total_amount: number;
  paid_amount: number;
  due_amount: number;
  status_id: number;
  invoice_date: string;
  created_at: string;
  updated_at: string;
  // Frontend/legacy/compatibility fields
  balanceDue?: number;
  status?: string;
  notes?: string;
  items?: any[];
  dueDate?: string;
  taxRate?: number;
  issueDate?: string;
  paymentMethod?: string;
}

export interface TableStatus {
  id: number;
  name: string;
}

export interface Table {
  id: number;
  business_id: number;
  table_number: string;
  location: string;
  status_id: number;
  reserved_by: string;
  created_at: string;
  updated_at: string;
}

export interface FoodCategory {
  id: number;
  name: string;
}

export interface SpiceLevel {
  id: number;
  name: string;
}

export interface FoodItem {
  id: number;
  business_id: number;
  category_id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  spice_level_id: number;
  preparation_time: number;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrderType {
  id: number;
  name: string;
}

export interface OrderStatus {
  id: number;
  name: string;
}

export interface CafeOrder {
  id: number;
  business_id: number;
  order_number: string;
  table_id: number;
  guest_id: number;
  customer_name: string;
  order_type_id: number;
  status_id: number;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paid_at: string;
  notes: string;
  served_by: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItemStatus {
  id: number;
  name: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  food_item_id: number;
  quantity: number;
  unit_price: number;
  total_price: number;
  notes: string;
  status_id: number;
  created_at: string;
  updated_at: string;
}
