export default function CalendarBadge() {
  const now = new Date()
  const weekday = now.toLocaleDateString("en-US", { weekday: "short" })
  const day = now.getDate()

  return (
    <span className="calendar-app-icon" aria-hidden="true">
      <small>{weekday}</small>
      <strong>{day}</strong>
    </span>
  )
}
