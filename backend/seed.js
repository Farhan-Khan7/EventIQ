import bcrypt from "bcryptjs";
import { connectToDatabase } from "./config/ConnectToDatabase.js";
import userModel from "./models/User.model.js";
import eventModel from "./models/Event.model.js";
import bookingModel from "./models/Booking.model.js";

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (days) => new Date(Date.now() + days * DAY);

const SEED_PASSWORD = "password123";

const users = [
  { username: "Admin User", email: "admin@eventiq.com", role: "admin" },
  { username: "Demo User", email: "user@eventiq.com", role: "user" },
  { username: "Alice Smith", email: "alice@eventiq.com", role: "user" },
  { username: "Bob Johnson", email: "bob@eventiq.com", role: "user" },
  { username: "Charlie Dave", email: "charlie@eventiq.com", role: "user" },
  { username: "Diana Prince", email: "diana@eventiq.com", role: "user" },
  { username: "Ethan Hunt", email: "ethan@eventiq.com", role: "user" },
  { username: "Fiona Gallagher", email: "fiona@eventiq.com", role: "user" },
  { username: "George Miller", email: "george@eventiq.com", role: "user" },
  { username: "Hannah Montana", email: "hannah@eventiq.com", role: "user" },
];

const events = [
  {
    title: "React & Node.js Developer Retreat",
    description: "Join us for a 3-day deep dive into modern full-stack web development. Perfect for developers looking to take their skills to the next level.",
    date: daysFromNow(10),
    location: "Silicon Valley Innovation Center, CA",
    category: "tech",
    totalSeats: 200,
    ticketPrice: 0,
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800",
  },
  {
    title: "Neon Nights EDM Festival",
    description: "Experience an unforgettable night of EDM, techno, and dazzling light shows with top DJs from around the globe.",
    date: daysFromNow(20),
    location: "Grand Arena, New York",
    category: "music",
    totalSeats: 500,
    ticketPrice: 1500,
    image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=800",
  },
  {
    title: "Global Leaders Business Summit",
    description: "A premium gathering of CEOs, founders, and investors discussing the future of global commerce and AI integration.",
    date: daysFromNow(15),
    location: "The Ritz-Carlton, London",
    category: "business",
    totalSeats: 150,
    ticketPrice: 5000,
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&q=80&w=800",
  },
  {
    title: "Modern Art Expo",
    description: "Discover breathtaking contemporary and modern arts from underground and trending artists this season.",
    date: daysFromNow(5),
    location: "Downtown Art Museum",
    category: "art",
    totalSeats: 300,
    ticketPrice: 200,
    image: "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&q=80&w=800",
  },
  {
    title: "Startup Pitch Competition",
    description: "Watch 25 startups pitch for seed funding. Great networking for entrepreneurs and angel investors.",
    date: daysFromNow(30),
    location: "Convention Center, Miami",
    category: "business",
    totalSeats: 250,
    ticketPrice: 100,
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800",
  },
  {
    title: "Cloud Computing Architecture Seminar",
    description: "A purely technical breakdown of scalable cloud solutions, multi-region routing, and serverless compute processing.",
    date: daysFromNow(12),
    location: "Tech Hub, Seattle",
    category: "tech",
    totalSeats: 100,
    ticketPrice: 600,
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800",
  },
];

const BOOKING_STATUSES = ["pending", "confirmed", "cancelled"];

const seedDatabase = async () => {
  try {
    await connectToDatabase();

    await bookingModel.deleteMany();
    await eventModel.deleteMany();
    await userModel.deleteMany();
    console.log("Cleared existing data.");

    // Users
    const hashedPassword = await bcrypt.hash(SEED_PASSWORD, 10);
    const createdUsers = await userModel.insertMany(
      users.map((u) => ({ ...u, password: hashedPassword, isVerified: true }))
    );
    const adminUser = createdUsers.find((u) => u.role === "admin");
    const normalUsers = createdUsers.filter((u) => u.role === "user");
    console.log(`Created ${createdUsers.length} users.`);

    // Events (admin ke naam se)
    const createdEvents = await eventModel.insertMany(
      events.map((e) => ({
        ...e,
        availableSeats: e.totalSeats,
        createdBy: adminUser._id,
      }))
    );
    console.log(`Created ${createdEvents.length} events.`);

    // Bookings
    const bookingsData = [];

    for (const event of createdEvents) {
      const randomCount = Math.floor(Math.random() * 4) + 3; // 3 se 6 users
      const selectedUsers = [...normalUsers]
        .sort(() => 0.5 - Math.random())
        .slice(0, randomCount);

      let seatsHeld = 0;

      for (const user of selectedUsers) {
        const seats = Math.floor(Math.random() * 3) + 1; // 1 se 3 seats
        const status = BOOKING_STATUSES[Math.floor(Math.random() * BOOKING_STATUSES.length)];

        // payment sirf confirmed booking ka ho sakta hai
        let paymentStatus = "not_paid";
        if (status === "confirmed") {
          paymentStatus =
            event.ticketPrice === 0 || Math.random() > 0.3 ? "paid" : "not_paid";
        }

        bookingsData.push({
          userId: user._id,
          eventId: event._id,
          seats,
          amount: event.ticketPrice * seats,
          status,
          paymentStatus,
        });

        // pending aur confirmed seats hold karte hain, cancelled nahi
        if (status !== "cancelled") {
          seatsHeld += seats;
        }
      }

      await eventModel.findByIdAndUpdate(event._id, {
        $inc: { availableSeats: -seatsHeld },
      });
    }

    await bookingModel.insertMany(bookingsData);
    console.log(`Inserted ${bookingsData.length} bookings.`);

    console.log("\nDatabase seeded successfully!");
    console.log("Admin: admin@eventiq.com");
    console.log("User:  user@eventiq.com");
    console.log(`Password (all users): ${SEED_PASSWORD}\n`);

    process.exit(0);
  } catch (error) {
    console.error("Error seeding data:", error);
    process.exit(1);
  }
};

seedDatabase();