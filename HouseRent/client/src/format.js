const rupiah = new Intl.NumberFormat("en-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const formatRupiah = (value) => rupiah.format(value);
export const formatDate = (value) => date.format(new Date(value));
export const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
export const HOME_BY_ROLE = { renter: "/", owner: "/owner/properties", admin: "/admin" };
