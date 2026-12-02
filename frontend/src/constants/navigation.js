export const NAV_ITEMS = {
  BUSINESS: [
    { to: '/dashboard', label: 'Dashboard', end: true },
    { to: '/shipments', label: 'My shipments', end: true },
    { to: '/shipments/new', label: 'New shipment' },
  ],
  AGENT: [{ to: '/agent', label: 'My deliveries' }],
  ADMIN: [{ to: '/admin', label: 'All shipments', end: true }],
}