export default function CalendarBadge() {
  const now = new Date()
  const weekday = now.toLocaleDateString("en-US", { weekday: "short" })
  const day = String(now.getDate())

  return (
    <span
      className="calendar-app-icon"
      aria-hidden="true"
      data-weekday={weekday}
      data-day={day}
    />
  )
}
