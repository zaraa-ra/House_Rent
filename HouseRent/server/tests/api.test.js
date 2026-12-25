// Integration tests: real HTTP requests against a real MongoDB database.
// The database named in TEST_MONGO_URI is dropped before and after the run.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import mongoose from "mongoose";
import request from "supertest";

process.env.JWT_SECRET = "test-secret-only-used-by-the-tests";
const { default: app } = await import("../app.js");
const { connectDatabase } = await import("../config/connect.js");
const { UPLOAD_DIR } = await import("../config/imageStore.js");
const { default: User } = await import("../models/User.js");
const { default: Property } = await import("../models/Property.js");
const { default: Booking } = await import("../models/Booking.js");

const PASSWORD = "Password123";
const PIXEL = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const api = request(app);
const tokens = {};
const as = (who) => ({ Authorization: `Bearer ${tokens[who]}` });
const nextWeek = () => new Date(Date.now() + 7 * 86_400_000).toISOString();
const home = (extra = {}) => ({
  title: "Test house", description: "A house used by the tests", type: "house",
  city: "Jakarta", address: "Jl. Uji No. 1", rentPerMonth: 3000000, bedrooms: 2, ...extra,
});
const addHome = async (extra) => (await api.post("/api/owner/properties").set(as("owner")).send(home(extra)).expect(201)).body.property;
const requestHome = (who, propertyId, extra = {}) =>
  api.post("/api/renter/bookings").set(as(who)).send({ propertyId, startDate: nextWeek(), months: 6, ...extra });

before(async () => {
  await connectDatabase(process.env.TEST_MONGO_URI ?? "mongodb://127.0.0.1:27017/houserent_test");
  await mongoose.connection.dropDatabase();
  await Promise.all([User.init(), Property.init(), Booking.init()]);
  await User.create({ name: "Admin", email: "admin@test.dev", phone: "0812000000", password: PASSWORD, role: "admin" });
  tokens.admin = (await api.post("/api/users/login").send({ email: "admin@test.dev", password: PASSWORD })).body.token;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe("Accounts", () => {
  test("registers a renter and never returns the password", async () => {
    for (const who of ["renter", "renter2"]) {
      const res = await api.post("/api/users/register")
        .send({ name: who, email: `${who}@test.dev`, phone: "0812345678", password: PASSWORD }).expect(201);
      assert.equal(res.body.user.role, "renter");
      assert.equal(res.body.user.password, undefined);
      tokens[who] = res.body.token;
    }
  });
  test("a new owner starts without approval", async () => {
    const res = await api.post("/api/users/register")
      .send({ name: "Owner", email: "owner@test.dev", phone: "0812345678", password: PASSWORD, role: "owner" }).expect(201);
    assert.equal(res.body.user.isApproved, false);
    tokens.owner = res.body.token;
  });
  test("stores the password as a hash", async () => {
    const user = await User.findOne({ email: "renter@test.dev" }).select("+password");
    assert.match(user.password, /^\$2[aby]\$/);
  });
  test("refuses a duplicate email, a short password and the admin role", async () => {
    const base = { name: "X", email: "renter@test.dev", phone: "0812345678", password: PASSWORD };
    await api.post("/api/users/register").send(base).expect(409);
    await api.post("/api/users/register").send({ ...base, email: "x@test.dev", password: "short" }).expect(400);
    await api.post("/api/users/register").send({ ...base, email: "x@test.dev", role: "admin" }).expect(400);
  });
  test("refuses a wrong password and an operator injection", async () => {
    await api.post("/api/users/login").send({ email: "renter@test.dev", password: "wrong-password" }).expect(401);
    await api.post("/api/users/login").send({ email: { $ne: null }, password: { $ne: null } }).expect(400);
  });
  test("protects private routes by token and by role", async () => {
    await api.get("/api/users/me").expect(401);
    await api.get("/api/users/me").set("Authorization", "Bearer broken").expect(401);
    await api.get("/api/admin/stats").set(as("renter")).expect(403);
    await api.get("/api/owner/properties").set(as("renter")).expect(403);
  });
});

describe("Owner approval and listings", () => {
  test("an owner can publish only after admin approval", async () => {
    await api.post("/api/owner/properties").set(as("owner")).send(home()).expect(403);
    const owner = await User.findOne({ email: "owner@test.dev" });
    await api.patch(`/api/admin/owners/${owner._id}/approval`).set(as("admin")).send({ isApproved: true }).expect(200);
    await addHome();
  });
  test("validates listing data", async () => {
    const res = await api.post("/api/owner/properties").set(as("owner")).send(home({ rentPerMonth: 0, type: "castle" })).expect(400);
    assert.match(res.body.message, /above zero/);
  });
  test("stores an uploaded image and refuses other files", async () => {
    const res = await api.post("/api/owner/properties").set(as("owner")).field(home({ title: "With photo", amenities: "AC, Wi-Fi" }))
      .attach("images", PIXEL, { filename: "a.png", contentType: "image/png" }).expect(201);
    const { images, amenities, _id } = res.body.property;
    assert.deepEqual(amenities, ["AC", "Wi-Fi"]);
    await api.get(`/uploads/${images[0]}`).expect(200);
    await api.delete(`/api/owner/properties/${_id}`).set(as("owner")).expect(200);
    await assert.rejects(fs.access(path.join(UPLOAD_DIR, images[0])));
    await api.post("/api/owner/properties").set(as("owner")).field(home())
      .attach("images", Buffer.from("<script>"), { filename: "a.html", contentType: "text/html" }).expect(400);

    // On Vercel, photos are kept in MongoDB instead of the uploads folder.
    process.env.VERCEL = "1";
    try {
      const res = await api.post("/api/owner/properties").set(as("owner")).field(home())
        .attach("images", PIXEL, { filename: "a.png", contentType: "image/png" }).expect(201);
      const { images: stored, _id: storedId } = res.body.property;
      await assert.rejects(fs.access(path.join(UPLOAD_DIR, stored[0])));
      const photo = await api.get(`/uploads/${stored[0]}`).expect(200).expect("Content-Type", /image\/png/);
      assert.deepEqual(photo.body, PIXEL);
      await api.delete(`/api/owner/properties/${storedId}`).set(as("owner")).expect(200);
      await api.get(`/uploads/${stored[0]}`).expect(404);
    } finally {
      delete process.env.VERCEL;
    }
  });
  test("filters, sorts and pages the public search", async () => {
    for (let i = 1; i <= 10; i++) await addHome({ title: `Room ${i}`, type: "room", city: "Bandung", rentPerMonth: i * 100000, bedrooms: 1 });
    const cheap = await api.get("/api/properties").query({ keyword: "bandung", maxRent: 300000, sort: "price_desc" }).expect(200);
    assert.deepEqual(cheap.body.properties.map((p) => p.rentPerMonth), [300000, 200000, 100000]);
    const page2 = await api.get("/api/properties").query({ type: "room", page: 2 }).expect(200);
    assert.equal(page2.body.total, 10);
    assert.equal(page2.body.properties.length, 1);
    const symbols = await api.get("/api/properties").query({ keyword: ".*" }).expect(200);
    assert.equal(symbols.body.total, 0);
  });
  test("an owner cannot edit another owner's property", async () => {
    const other = await User.create({ name: "Other", email: "other@test.dev", phone: "0812345678", password: PASSWORD, role: "owner" });
    const foreign = await Property.create({ ...home(), owner: other._id });
    await api.put(`/api/owner/properties/${foreign._id}`).set(as("owner")).send({ title: "Mine now" }).expect(404);
    await api.delete(`/api/owner/properties/${foreign._id}`).set(as("owner")).expect(404);
  });
  test("revoking an owner hides the listings, restoring shows them", async () => {
    const owner = await User.findOne({ email: "owner@test.dev" });
    const url = `/api/admin/owners/${owner._id}/approval`;
    await api.patch(url).set(as("admin")).send({ isApproved: false }).expect(200);
    assert.equal((await api.get("/api/properties").query({ type: "room" })).body.total, 0);
    await api.patch(url).set(as("admin")).send({ isApproved: true }).expect(200);
    assert.equal((await api.get("/api/properties").query({ type: "room" })).body.total, 10);
  });
});

describe("Bookings", () => {
  test("a renter can request once, sees no contact yet, and can cancel", async () => {
    const property = await addHome();
    const { body } = await requestHome("renter", property._id).expect(201);
    assert.equal(body.booking.totalRent, 18000000);
    await requestHome("renter", property._id).expect(409);
    const mine = (await api.get("/api/renter/bookings").set(as("renter"))).body.bookings[0];
    assert.equal(mine.owner.phone, undefined);
    await api.patch(`/api/renter/bookings/${body.booking._id}/cancel`).set(as("renter")).expect(200);
    await requestHome("renter", property._id).expect(201);
  });
  test("refuses a past date, an invalid duration and an unknown property", async () => {
    const property = await addHome();
    await requestHome("renter", property._id, { startDate: "2020-01-01" }).expect(400);
    await requestHome("renter", property._id, { months: 0 }).expect(400);
    await requestHome("renter", "not-an-id").expect(400);
    await requestHome("renter", new mongoose.Types.ObjectId()).expect(404);
  });
  test("approval books the property, rejects the rest and can be released", async () => {
    const property = await addHome();
    const first = (await requestHome("renter", property._id).expect(201)).body.booking;
    const second = (await requestHome("renter2", property._id).expect(201)).body.booking;
    await api.patch(`/api/owner/bookings/${first._id}`).set(as("owner")).send({ status: "approved" }).expect(200);
    assert.equal((await Booking.findById(second._id)).status, "rejected");
    assert.equal((await Property.findById(property._id)).status, "booked");
    const mine = (await api.get("/api/renter/bookings").set(as("renter"))).body.bookings[0];
    assert.equal(mine.owner.phone, "0812345678");
    await requestHome("renter2", property._id).expect(409);
    await api.delete(`/api/owner/properties/${property._id}`).set(as("owner")).expect(409);
    await api.patch(`/api/owner/properties/${property._id}/release`).set(as("owner")).expect(200);
    assert.equal((await Booking.findById(first._id)).status, "completed");
  });
  test("two approvals at the same moment book the property only once", async () => {
    const property = await addHome();
    const ids = [];
    for (const who of ["renter", "renter2"]) ids.push((await requestHome(who, property._id).expect(201)).body.booking._id);
    const results = await Promise.all(ids.map((id) => api.patch(`/api/owner/bookings/${id}`).set(as("owner")).send({ status: "approved" })));
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
    assert.equal(await Booking.countDocuments({ property: property._id, status: "approved" }), 1);
  });
});

describe("Admin", () => {
  test("returns totals and city averages", async () => {
    const { body } = await api.get("/api/admin/stats").set(as("admin")).expect(200);
    assert.equal(body.users.renter, 2);
    assert.equal(body.cities.find((c) => c.city === "Bandung").averageRent, 550000);
  });
  test("unknown routes answer with JSON 404", async () => {
    const res = await api.get("/api/nothing").expect(404);
    assert.match(res.body.message, /Route not found/);
  });
});
