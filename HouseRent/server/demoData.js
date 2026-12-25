import Booking from "./models/Booking.js";
import Property from "./models/Property.js";
import User from "./models/User.js";

const daysFromNow = (days) => new Date(Date.now() + days * 86_400_000);

// Without a password, the demo passwords from README.md are used.
export async function createDemoData(password) {
  const [, dewi, bagus, , sinta, raka] = await User.create(
    [
      { name: "Site Admin", email: "admin@houserent.test", phone: "081200000001", password: password ?? "Admin123!", role: "admin" },
      { name: "Dewi Lestari", email: "owner@houserent.test", phone: "081200000002", password: password ?? "Owner123!", role: "owner" },
      { name: "Bagus Pratama", email: "bagus@houserent.test", phone: "081200000003", password: password ?? "Owner123!", role: "owner" },
      { name: "Nadia Putri", email: "nadia@houserent.test", phone: "081200000004", password: password ?? "Owner123!", role: "owner", isApproved: false },
      { name: "Sinta Maharani", email: "renter@houserent.test", phone: "081200000005", password: password ?? "Renter123!" },
      { name: "Raka Wijaya", email: "raka@houserent.test", phone: "081200000006", password: password ?? "Renter123!" },
    ],
    { ordered: true }
  );

  const listing = (owner, title, type, city, address, rent, beds, baths, furnishing, amenities, image, description) => ({
    owner: owner._id, title, type, city, address, rentPerMonth: rent, bedrooms: beds, bathrooms: baths,
    furnishing, amenities, images: [image], description,
  });

  const homes = await Property.create(
    [
      listing(dewi, "Two-storey family house near Puri", "house", "Jakarta", "Jl. Kembangan Raya, West Jakarta", 7500000, 3, 2, "semi-furnished", ["Carport", "Garden", "Water heater"], "demo-1.png",
        "A bright corner house with a small front garden. Ten minutes from the toll gate and close to schools and a supermarket."),
      listing(dewi, "Studio apartment by the station", "apartment", "Jakarta", "Jl. Daan Mogot, West Jakarta", 3800000, 1, 1, "furnished", ["Wi-Fi", "AC", "Swimming pool", "Security 24h"], "demo-2.png",
        "Compact studio on the 12th floor. Walk to the commuter line and the bus stop. Suitable for one person or a couple."),
      listing(dewi, "Quiet room for students", "room", "Jakarta", "Jl. Duri Kosambi, Cengkareng", 1200000, 1, 1, "furnished", ["Wi-Fi", "AC", "Shared kitchen"], "demo-3.png",
        "Private room with its own bathroom, walking distance from campus. Electricity is billed separately."),
      listing(bagus, "Hillside villa with a view", "villa", "Bandung", "Jl. Dago Atas, Coblong", 15000000, 4, 3, "furnished", ["Garden", "Fireplace", "Carport", "Wi-Fi"], "demo-4.png",
        "Four bedrooms, a wide terrace and cool evenings. Best for a family or a small team that works remotely."),
      listing(bagus, "Compact house in Antapani", "house", "Bandung", "Jl. Terusan Jakarta, Antapani", 4200000, 2, 1, "unfurnished", ["Carport"], "demo-5.png",
        "Recently repainted two-bedroom house in a gated street. Bring your own furniture."),
      listing(bagus, "City apartment for two", "apartment", "Surabaya", "Jl. Mayjen Sungkono, Dukuh Pakis", 5000000, 2, 1, "semi-furnished", ["AC", "Gym", "Security 24h"], "demo-6.png",
        "Two-bedroom unit above a shopping street, with a kitchen set and wardrobes already installed."),
      listing(dewi, "Garden house in BSD", "house", "Tangerang", "Jl. Letnan Sutopo, BSD City", 6800000, 3, 2, "semi-furnished", ["Garden", "Carport", "Security 24h"], "demo-7.png",
        "Family house beside a park, with a covered carport and a kitchen that opens to the back garden."),
      listing(bagus, "Budget room near Dipatiukur", "room", "Bandung", "Jl. Dipatiukur, Coblong", 950000, 1, 1, "semi-furnished", ["Wi-Fi", "Parking"], "demo-8.png",
        "Simple and clean room with a bed and a wardrobe. Many food stalls nearby and easy public transport."),
    ],
    { ordered: true }
  );

  const book = (home, renter, status, start, months, message) => ({
    property: home._id, owner: home.owner, renter: renter._id, rentPerMonth: home.rentPerMonth,
    status, startDate: daysFromNow(start), months, message,
  });
  await Booking.create([
    book(homes[0], raka, "pending", 14, 12, "We are a family of three. May we visit this weekend?"),
    book(homes[1], raka, "rejected", 10, 6, "Is a six-month stay possible?"),
    book(homes[5], sinta, "approved", 7, 12, "I start a new job in Surabaya next month."),
  ]);
  homes[5].status = "booked";
  await homes[5].save();
}

// Used on Vercel: fills a new database once and never touches existing data.
export async function seedWhenEmpty(password) {
  await User.init(); // the unique email index must exist first
  if (await User.exists({})) return;
  try {
    await createDemoData(password);
  } catch (error) {
    if (error.code !== 11000) throw error; // another instance was faster
  }
}
