export const STATUS_LABEL = {
  placed: "New",
  confirmed: "Confirmed",
  packed: "Packed",
  on_the_way: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const STATUS_TONE = {
  placed: "orange",
  confirmed: "orange",
  packed: "orange",
  on_the_way: "dark",
  delivered: "green",
  cancelled: "grey",
};

// The next step an admin can move an order to
export const NEXT_STEP = {
  placed: { status: "confirmed", label: "Confirm order" },
  confirmed: { status: "packed", label: "Mark packed" },
  packed: { status: "on_the_way", label: "Send out for delivery" },
  on_the_way: { status: "delivered", label: "Mark delivered" },
};

export function when(d) {
  return new Date(d).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}
