export default function AppointmentTabs({
  activeTab,
  setActiveTab,
  upcomingCount,
  pastCount,
}) {
  return (
    <div className="owner-appointments-tabs" aria-label="Appointment filters">
      <button
        type="button"
        className={activeTab === 'upcoming' ? 'owner-tab--active' : ''}
        aria-pressed={activeTab === 'upcoming'}
        onClick={() => setActiveTab('upcoming')}
      >
        Upcoming
        <span>{upcomingCount}</span>
      </button>
      <button
        type="button"
        className={activeTab === 'past' ? 'owner-tab--active' : ''}
        aria-pressed={activeTab === 'past'}
        onClick={() => setActiveTab('past')}
      >
        Past
        <span>{pastCount}</span>
      </button>
    </div>
  )
}
