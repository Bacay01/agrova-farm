// Delivery settings — change these to the client's real numbers.
export const deliveryConfig = {
  // Where riders leave from (the farm). Placeholder: Ibadan — replace with the farm's real GPS point.
  farm: { name: "Agrova Farms", lat: 7.4429, lng: 3.9006 },

  baseFee: 1500, // ₦ flat fee for every delivery
  perKm: 150, // ₦ added per km (straight-line distance)
  maxKm: 60, // beyond this we don't deliver
  freeOver: 100000, // ₦ order subtotal that gets free delivery (0 = never)

  packMinutes: 20, // time to confirm + pack an order
  minutesPerKm: 3, // average rider speed in traffic (≈20 km/h)

  phone: "+234 000 000 0000", // number customers call about deliveries
};
