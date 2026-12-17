const STAFF = ['admin', 'staff', 'volunteer']

// One list for the sidebar and for the role checks: [address, label, allowed roles]
export const staffPages = [
  ['/staff/dashboard', 'Dashboard', STAFF],
  ['/staff/requests', 'Rescue requests', STAFF],
  ['/staff/animals', 'Animals', STAFF],
  ['/staff/medical', 'Medical', STAFF],
  ['/staff/vaccinations', 'Vaccinations', STAFF],
  ['/staff/foster', 'Foster homes', STAFF],
  ['/staff/adoptions', 'Adoptions', ['admin', 'staff']],
  ['/staff/signups', 'Sign-ups', STAFF],
  ['/staff/sponsorships', 'Sponsorships', STAFF],
  ['/staff/alumni', 'Alumni', STAFF],
  ['/staff/inbox', 'Inbox', STAFF],
  ['/staff/my-home', 'My foster home', [...STAFF, 'foster']],
  ['/staff/admin', 'Admin', ['admin']],
]

export const rolesFor = (path) => staffPages.find((page) => page[0] === path)[2]
