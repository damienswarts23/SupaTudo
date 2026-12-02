export const dateKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const asDate = (value) => new Date(`${value}T12:00:00`);
export const addDays = (value, n) => {
  const d = asDate(value);
  d.setDate(d.getDate() + n);
  return dateKey(d);
};
export const monday = (value) =>
  addDays(value, -((asDate(value).getDay() + 6) % 7));
export const pretty = (value) =>
  value
    ? asDate(value).toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : "Unscheduled";
export const remainingSeconds = (session, now = Date.now()) =>
  session?.status === "running"
    ? Math.max(0, Math.ceil((Date.parse(session.ends_at) - now) / 1000))
    : (session?.remaining_seconds ?? 1500);
