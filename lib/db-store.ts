import mongoose, { Schema, Document } from "mongoose";
import { connectToDatabase } from "./mongodb";

// --- Interfaces & Types ---
export interface IUser {
  id: string; // Unified string ID
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: "admin" | "customer";
  createdAt: Date;
}

export interface IField {
  id: string;
  name: string;
  type: "Soccer" | "Cricket";
  pricePerHour: number;
  image: string;
  status: "Active" | "Maintenance";
}

export interface IBooking {
  id: string;
  bookingId: string; // SS-XXXX
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  fieldType: "Soccer" | "Cricket";
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "06:00 AM - 07:00 AM"
  totalAmount: number;
  paymentMethod: "Online" | "Cash" | "UPI";
  paymentStatus: "Pending" | "Paid" | "Failed" | "Refunded";
  bookingStatus: "Confirmed" | "Cancelled" | "Completed";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: Date;
}

// --- Mongoose Models ---

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["admin", "customer"], default: "customer" },
  createdAt: { type: Date, default: Date.now }
});

const FieldSchema = new Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ["Soccer", "Cricket"], required: true },
  pricePerHour: { type: Number, default: 1000 },
  image: { type: String, required: true },
  status: { type: String, enum: ["Active", "Maintenance"], default: "Active" }
});

const BookingSchema = new Schema({
  bookingId: { type: String, required: true, unique: true },
  customer: {
    id: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true }
  },
  fieldType: { type: String, enum: ["Soccer", "Cricket"], required: true },
  date: { type: String, required: true },
  timeSlot: { type: String, required: true },
  totalAmount: { type: Number, default: 1000 },
  paymentMethod: { type: String, enum: ["Online", "Cash", "UPI"], required: true },
  paymentStatus: { type: String, enum: ["Pending", "Paid", "Failed", "Refunded"], default: "Pending" },
  bookingStatus: { type: String, enum: ["Confirmed", "Cancelled", "Completed"], default: "Confirmed" },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  createdAt: { type: Date, default: Date.now }
});

// Avoid compiling schemas multiple times
let UserModel: any;
let FieldModel: any;
let BookingModel: any;

try {
  UserModel = mongoose.model("User") || mongoose.model("User", UserSchema);
} catch {
  UserModel = mongoose.model("User", UserSchema);
}

try {
  FieldModel = mongoose.model("Field") || mongoose.model("Field", FieldSchema);
} catch {
  FieldModel = mongoose.model("Field", FieldSchema);
}

try {
  BookingModel = mongoose.model("Booking") || mongoose.model("Booking", BookingSchema);
} catch {
  BookingModel = mongoose.model("Booking", BookingSchema);
}

// --- In-Memory Simulation Database (Fallbacks) ---

const initialFields: IField[] = [
  {
    id: "f1",
    name: "Alphonzo Soccer Turf",
    type: "Soccer",
    pricePerHour: 1000,
    image: "https://picsum.photos/seed/soccer/800/600",
    status: "Active"
  },
  {
    id: "f2",
    name: "Wankhede Cricket Box Pitch",
    type: "Cricket",
    pricePerHour: 1000,
    image: "https://picsum.photos/seed/cricket/800/600",
    status: "Active"
  }
];

class MemoryDatabase {
  users: IUser[] = [
    {
      id: "u_admin",
      name: "Arena Manager",
      email: "admin@sportsarena.com",
      phone: "+919876543210",
      passwordHash: "$2a$10$WqU2j0bC6YnLpx/kRszLfe9gN/z42eN7d8Kk5Gis/qCO.Oof80D1C", // "admin123"
      role: "admin",
      createdAt: new Date("2026-01-01")
    },
    {
      id: "u_customer",
      name: "Sachin Tendulkar",
      email: "sachin@gmail.com",
      phone: "+919988776655",
      passwordHash: "$2a$10$WqU2j0bC6YnLpx/kRszLfe9gN/z42eN7d8Kk5Gis/qCO.Oof80D1C", // "admin123"
      role: "customer",
      createdAt: new Date("2026-01-02")
    }
  ];

  fields: IField[] = [...initialFields];

  bookings: IBooking[] = [
    {
      id: "b1",
      bookingId: "SS-8134",
      customer: {
        id: "u_customer",
        name: "Sachin Tendulkar",
        email: "sachin@gmail.com",
        phone: "+919988776655"
      },
      fieldType: "Cricket",
      date: new Date().toISOString().split("T")[0],
      timeSlot: "06:00 AM - 07:00 AM",
      totalAmount: 1000,
      paymentMethod: "Online",
      paymentStatus: "Paid",
      bookingStatus: "Confirmed",
      createdAt: new Date()
    }
  ];
}

const memoryDb = new MemoryDatabase();

// --- DB operations Router ---

export const dbStore = {
  // --- Check status ---
  isUsingMongoDB: async (): Promise<boolean> => {
    try {
      const conn = await connectToDatabase();
      return conn !== null;
    } catch {
      return false;
    }
  },

  // --- Users Operations ---
  getUsers: async (): Promise<IUser[]> => {
    const isMongo = await dbStore.isUsingMongoDB();
    if (isMongo) {
      const users = await UserModel.find({});
      return users.map((u: any) => ({
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        phone: u.phone,
        passwordHash: u.passwordHash,
        role: u.role,
        createdAt: u.createdAt
      }));
    } else {
      return memoryDb.users;
    }
  },

  findUserByEmail: async (email: string): Promise<IUser | null> => {
    const isMongo = await dbStore.isUsingMongoDB();
    if (isMongo) {
      const u = await UserModel.findOne({ email: email.toLowerCase() });
      if (!u) return null;
      return {
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        phone: u.phone,
        passwordHash: u.passwordHash,
        role: u.role,
        createdAt: u.createdAt
      };
    } else {
      const u = memoryDb.users.find(user => user.email.toLowerCase() === email.toLowerCase());
      return u || null;
    }
  },

  findUserById: async (id: string): Promise<IUser | null> => {
    const isMongo = await dbStore.isUsingMongoDB();
    if (isMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        // Fallback or search in memory in case it's u_admin
        const u = memoryDb.users.find(user => user.id === id);
        return u || null;
      }
      const u = await UserModel.findById(id);
      if (!u) return null;
      return {
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        phone: u.phone,
        passwordHash: u.passwordHash,
        role: u.role,
        createdAt: u.createdAt
      };
    } else {
      const u = memoryDb.users.find(user => user.id === id);
      return u || null;
    }
  },

  createUser: async (user: Omit<IUser, "id" | "createdAt">): Promise<IUser> => {
    const isMongo = await dbStore.isUsingMongoDB();
    if (isMongo) {
      const u = await UserModel.create({
        name: user.name,
        email: user.email.toLowerCase(),
        phone: user.phone,
        passwordHash: user.passwordHash,
        role: user.role
      });
      return {
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        phone: u.phone,
        passwordHash: u.passwordHash,
        role: u.role,
        createdAt: u.createdAt
      };
    } else {
      const newUser: IUser = {
        id: "u_" + Math.random().toString(36).substr(2, 9),
        name: user.name,
        email: user.email.toLowerCase(),
        phone: user.phone,
        passwordHash: user.passwordHash,
        role: user.role as any,
        createdAt: new Date()
      };
      memoryDb.users.push(newUser);
      return newUser;
    }
  },

  // --- Fields Operations ---
  getFields: async (): Promise<IField[]> => {
    const isMongo = await dbStore.isUsingMongoDB();
    if (isMongo) {
      // Pre-seed database if empty
      const count = await FieldModel.countDocuments();
      if (count === 0) {
        await FieldModel.insertMany(initialFields.map(f => ({
          name: f.name,
          type: f.type,
          pricePerHour: f.pricePerHour,
          image: f.image,
          status: f.status
        })));
      }
      const fields = await FieldModel.find({});
      return fields.map((f: any) => ({
        id: f._id.toString(),
        name: f.name,
        type: f.type,
        pricePerHour: f.pricePerHour,
        image: f.image,
        status: f.status
      }));
    } else {
      return memoryDb.fields;
    }
  },

  toggleFieldStatus: async (indexOrId: string, status: "Active" | "Maintenance"): Promise<IField | null> => {
    const isMongo = await dbStore.isUsingMongoDB();
    if (isMongo && mongoose.Types.ObjectId.isValid(indexOrId)) {
      const field = await FieldModel.findByIdAndUpdate(indexOrId, { status }, { new: true });
      if (!field) return null;
      return {
        id: field._id.toString(),
        name: field.name,
        type: field.type,
        pricePerHour: field.pricePerHour,
        image: field.image,
        status: field.status
      };
    } else {
      const field = memoryDb.fields.find(f => f.id === indexOrId);
      if (field) {
        field.status = status;
        return field;
      }
      return null;
    }
  },

  // --- Bookings Operations ---
  getBookings: async (): Promise<IBooking[]> => {
    const isMongo = await dbStore.isUsingMongoDB();
    if (isMongo) {
      const bookings = await BookingModel.find({}).sort({ createdAt: -1 });
      return bookings.map((b: any) => ({
        id: b._id.toString(),
        bookingId: b.bookingId,
        customer: b.customer,
        fieldType: b.fieldType,
        date: b.date,
        timeSlot: b.timeSlot,
        totalAmount: b.totalAmount,
        paymentMethod: b.paymentMethod,
        paymentStatus: b.paymentStatus,
        bookingStatus: b.bookingStatus,
        razorpayOrderId: b.razorpayOrderId,
        razorpayPaymentId: b.razorpayPaymentId,
        createdAt: b.createdAt
      }));
    } else {
      return [...memoryDb.bookings].sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime());
    }
  },

  findBookingsByCustomer: async (customerId: string): Promise<IBooking[]> => {
    const isMongo = await dbStore.isUsingMongoDB();
    if (isMongo) {
      const bookings = await BookingModel.find({ "customer.id": customerId }).sort({ createdAt: -1 });
      return bookings.map((b: any) => ({
        id: b._id.toString(),
        bookingId: b.bookingId,
        customer: b.customer,
        fieldType: b.fieldType,
        date: b.date,
        timeSlot: b.timeSlot,
        totalAmount: b.totalAmount,
        paymentMethod: b.paymentMethod,
        paymentStatus: b.paymentStatus,
        bookingStatus: b.bookingStatus,
        razorpayOrderId: b.razorpayOrderId,
        razorpayPaymentId: b.razorpayPaymentId,
        createdAt: b.createdAt
      }));
    } else {
      return memoryDb.bookings
        .filter(b => b.customer.id === customerId)
        .sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime());
    }
  },

  findBookingByOrderOrId: async (orderIdOrId: string): Promise<IBooking | null> => {
    const isMongo = await dbStore.isUsingMongoDB();
    if (isMongo) {
      let b = null;
      if (mongoose.Types.ObjectId.isValid(orderIdOrId)) {
        b = await BookingModel.findById(orderIdOrId);
      }
      if (!b) {
        b = await BookingModel.findOne({
          $or: [{ razorpayOrderId: orderIdOrId }, { bookingId: orderIdOrId }]
        });
      }
      if (!b) return null;
      return {
        id: b._id.toString(),
        bookingId: b.bookingId,
        customer: b.customer,
        fieldType: b.fieldType,
        date: b.date,
        timeSlot: b.timeSlot,
        totalAmount: b.totalAmount,
        paymentMethod: b.paymentMethod,
        paymentStatus: b.paymentStatus,
        bookingStatus: b.bookingStatus,
        razorpayOrderId: b.razorpayOrderId,
        razorpayPaymentId: b.razorpayPaymentId,
        createdAt: b.createdAt
      };
    } else {
      const b = memoryDb.bookings.find(booking => 
        booking.id === orderIdOrId || 
        booking.razorpayOrderId === orderIdOrId || 
        booking.bookingId === orderIdOrId
      );
      return b || null;
    }
  },

  createBooking: async (booking: Omit<IBooking, "id" | "bookingId" | "createdAt">): Promise<IBooking> => {
    const randId = Math.floor(1000 + Math.random() * 9000);
    const bookingId = `SS-${randId}`;

    const isMongo = await dbStore.isUsingMongoDB();
    if (isMongo) {
      const b = await BookingModel.create({
        bookingId,
        customer: booking.customer,
        fieldType: booking.fieldType,
        date: booking.date,
        timeSlot: booking.timeSlot,
        totalAmount: booking.totalAmount,
        paymentMethod: booking.paymentMethod,
        paymentStatus: booking.paymentStatus,
        bookingStatus: booking.bookingStatus,
        razorpayOrderId: booking.razorpayOrderId,
        razorpayPaymentId: booking.razorpayPaymentId
      });
      return {
        id: b._id.toString(),
        bookingId: b.bookingId,
        customer: b.customer,
        fieldType: b.fieldType,
        date: b.date,
        timeSlot: b.timeSlot,
        totalAmount: b.totalAmount,
        paymentMethod: b.paymentMethod,
        paymentStatus: b.paymentStatus,
        bookingStatus: b.bookingStatus,
        razorpayOrderId: b.razorpayOrderId,
        razorpayPaymentId: b.razorpayPaymentId,
        createdAt: b.createdAt
      };
    } else {
      const newBooking: IBooking = {
        id: "b_" + Math.random().toString(36).substr(2, 9),
        bookingId,
        customer: booking.customer,
        fieldType: booking.fieldType,
        date: booking.date,
        timeSlot: booking.timeSlot,
        totalAmount: booking.totalAmount,
        paymentMethod: booking.paymentMethod,
        paymentStatus: booking.paymentStatus,
        bookingStatus: booking.bookingStatus,
        razorpayOrderId: booking.razorpayOrderId,
        razorpayPaymentId: booking.razorpayPaymentId,
        createdAt: new Date()
      };
      memoryDb.bookings.push(newBooking);
      return newBooking;
    }
  },

  updateBooking: async (id: string, updates: Partial<Omit<IBooking, "id" | "bookingId">>): Promise<IBooking | null> => {
    const isMongo = await dbStore.isUsingMongoDB();
    if (isMongo && mongoose.Types.ObjectId.isValid(id)) {
      const b = await BookingModel.findByIdAndUpdate(id, updates, { new: true });
      if (!b) return null;
      return {
        id: b._id.toString(),
        bookingId: b.bookingId,
        customer: b.customer,
        fieldType: b.fieldType,
        date: b.date,
        timeSlot: b.timeSlot,
        totalAmount: b.totalAmount,
        paymentMethod: b.paymentMethod,
        paymentStatus: b.paymentStatus,
        bookingStatus: b.bookingStatus,
        razorpayOrderId: b.razorpayOrderId,
        razorpayPaymentId: b.razorpayPaymentId,
        createdAt: b.createdAt
      };
    } else {
      const bIndex = memoryDb.bookings.findIndex(booking => booking.id === id);
      if (bIndex !== -1) {
        memoryDb.bookings[bIndex] = {
          ...memoryDb.bookings[bIndex],
          ...updates
        };
        return memoryDb.bookings[bIndex];
      }
      return null;
    }
  }
};
