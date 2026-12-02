export function naira(amount) {
  return "₦" + Number(amount || 0).toLocaleString("en-NG");
}
