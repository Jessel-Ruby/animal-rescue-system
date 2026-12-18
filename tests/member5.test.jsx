import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

const mockRpc = vi.fn()
const mockFrom = vi.fn()

vi.mock('../src/lib/supabaseClient', () => ({
  supabase: {
    rpc: (...args) => mockRpc(...args),
    from: (...args) => mockFrom(...args),
  },
}))

vi.mock('../src/context/useAuth', () => ({
  useAuth: () => ({
    employee: { emp_id: 1, name: 'Admin User', role: 'admin', email: 'admin@rescue.test' },
    session: { user: { email: 'admin@rescue.test' } },
    loading: false,
  }),
}))

vi.mock('recharts', () => {
  const Box = ({ testId, children }) => <div data-testid={testId}>{children}</div>
  return {
    ResponsiveContainer: ({ children }) => <Box testId="recharts-responsive">{children}</Box>,
    PieChart: ({ children }) => <Box testId="recharts-pie-chart">{children}</Box>,
    Pie: ({ data }) => <div data-testid="recharts-pie">{JSON.stringify(data)}</div>,
    Cell: () => null,
    BarChart: ({ data, children }) => (
      <div data-testid="recharts-bar-chart" data-count={data?.length ?? 0}>
        {children}
      </div>
    ),
    Bar: ({ dataKey }) => <span data-testid={`recharts-bar-${dataKey}`} />,
    XAxis: () => null,
    YAxis: () => null,
    CartesianGrid: () => null,
    Tooltip: () => null,
    Legend: () => null,
  }
})

import Home from '../src/pages/Home'
import Adopt from '../src/pages/Adopt'
import AdoptionStatus from '../src/pages/AdoptionStatus'
import GetInvolved from '../src/pages/GetInvolved'
import Volunteer from '../src/pages/Volunteer'
import BecomeFoster from '../src/pages/BecomeFoster'
import Sponsor from '../src/pages/Sponsor'
import Dashboard from '../src/pages/staff/Dashboard'
import Adoptions from '../src/pages/staff/Adoptions'

function makeQueryChain(result) {
  const chain = {
    select: () => chain,
    eq: () => chain,
    order: () => chain,
    gte: () => chain,
    limit: () => chain,
    update: () => chain,
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  }
  return chain
}

beforeEach(() => {
  mockRpc.mockReset()
  mockFrom.mockReset()
})

describe('Member 5 – Home page', () => {
  it('renders hero sections, navigation links, and live stats', async () => {
    mockRpc.mockResolvedValue({
      data: [
        {
          animals_rescued: 10,
          animals_adopted: 4,
          animals_available: 3,
          animals_in_foster: 2,
          foster_homes: 5,
        },
      ],
      error: null,
    })

    mockFrom.mockImplementation((table) => {
      if (table === 'v_alumni') {
        return makeQueryChain({
          data: [
            {
              animal_id: 6,
              name: 'Moti',
              species: 'Dog',
              breed: 'Indie',
              photo_url: null,
              adoption_date: '2026-11-09',
            },
          ],
          error: null,
        })
      }
      if (table === 'v_available_animals') {
        return makeQueryChain({
          data: [
            { animal_id: 2, name: 'Mitti', species: 'Cat', breed: 'Indie', photo_url: null },
          ],
          error: null,
        })
      }
      return makeQueryChain({ data: [], error: null })
    })

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    )

    expect(screen.getByText('Loading live statistics…')).toBeInTheDocument()

    expect(screen.getByRole('link', { name: 'Report' })).toHaveAttribute('href', '/report')
    expect(screen.getByRole('link', { name: 'Adopt' })).toHaveAttribute('href', '/adopt')
    expect(screen.getByRole('link', { name: 'Donate' })).toHaveAttribute('href', '/sponsor')
    expect(screen.getByRole('link', { name: 'Volunteer' })).toHaveAttribute('href', '/volunteer')

    expect(await screen.findByText('10')).toBeInTheDocument()
    expect(screen.getByText('Animals rescued')).toBeInTheDocument()
    expect(screen.getByText('Our services')).toBeInTheDocument()
    expect(screen.getByText('How it works')).toBeInTheDocument()
    expect(screen.getByText('Get involved')).toBeInTheDocument()
    expect(screen.getByText('Moti')).toBeInTheDocument()
    expect(screen.getByText('Mitti')).toBeInTheDocument()
  })

  it('displays error message when public stats RPC fails', async () => {
    mockRpc.mockResolvedValue({ data: null, error: { message: 'Stats RPC unavailable' } })
    mockFrom.mockImplementation(() => makeQueryChain({ data: [], error: null }))

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Stats RPC unavailable')).toBeInTheDocument()
  })
})

describe('Member 5 – Adopt page', () => {
  const sampleAnimals = [
    {
      animal_id: 2,
      name: 'Mitti',
      species: 'Cat',
      breed: 'Indie',
      sex: 'F',
      photo_url: null,
      current_status: 'available',
    },
    {
      animal_id: 4,
      name: 'Rani',
      species: 'Dog',
      breed: 'Labrador mix',
      sex: 'F',
      photo_url: 'https://example.com/rani.jpg',
      current_status: 'in_foster',
    },
  ]

  it('reads ?q= from URL, renders placeholder for missing image, and filters by species', async () => {
    mockFrom.mockImplementation(() => makeQueryChain({ data: sampleAnimals, error: null }))

    render(
      <MemoryRouter initialEntries={['/adopt?q=mitti']}>
        <Adopt />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Mitti')).toBeInTheDocument()
    expect(screen.queryByText('Rani')).not.toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Placeholder image for Mitti' })).toBeInTheDocument()

    // Clear ?q= and filter by species Dog
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getByText('Rani')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Filter by species'), { target: { value: 'Dog' } })
    expect(screen.getByText('Rani')).toBeInTheDocument()
    expect(screen.queryByText('Mitti')).not.toBeInTheDocument()
  })

  it('shows required post-submit message after adoption application succeeds', async () => {
    mockFrom.mockImplementation(() => makeQueryChain({ data: sampleAnimals, error: null }))
    mockRpc.mockResolvedValue({ data: 12, error: null })

    render(
      <MemoryRouter initialEntries={['/adopt']}>
        <Adopt />
      </MemoryRouter>,
    )

    const buttons = await screen.findAllByRole('button', { name: 'Apply to adopt' })
    fireEvent.click(buttons[0])

    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Asha Rao' } })
    fireEvent.change(screen.getByLabelText('Phone number'), { target: { value: '9876543210' } })
    fireEvent.click(screen.getByRole('button', { name: 'Submit application' }))

    expect(await screen.findByText('Application submitted successfully! Application ID: 12')).toBeInTheDocument()
    expect(
      screen.getAllByText(
        'After submitting your application, our staff will contact you. Please keep your Application ID for future reference.',
      ).length,
    ).toBeGreaterThanOrEqual(1)
  })
})

describe('Member 5 – AdoptionStatus page', () => {
  it('validates invalid application IDs, handles not-found, and shows valid status', async () => {
    render(
      <MemoryRouter>
        <AdoptionStatus />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Application ID'), { target: { value: 'abc' } })
    fireEvent.click(screen.getByRole('button', { name: 'Check status' }))
    expect(
      screen.getByText('Enter a valid positive Application ID (for example, 5).'),
    ).toBeInTheDocument()
    expect(mockRpc).not.toHaveBeenCalled()

    mockRpc.mockResolvedValueOnce({ data: null, error: null })
    fireEvent.change(screen.getByLabelText('Application ID'), { target: { value: '9999' } })
    fireEvent.click(screen.getByRole('button', { name: 'Check status' }))
    expect(await screen.findByText('No adoption application found with ID #9999.')).toBeInTheDocument()

    mockRpc.mockResolvedValueOnce({ data: 'pending', error: null })
    fireEvent.change(screen.getByLabelText('Application ID'), { target: { value: '5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Check status' }))
    expect(await screen.findByText('Application #5')).toBeInTheDocument()
    expect(screen.getByText('pending')).toBeInTheDocument()
    expect(mockRpc).toHaveBeenLastCalledWith('get_adoption_status', { p_adoption_req_id: 5 })
  })
})

describe('Member 5 – GetInvolved, Volunteer & BecomeFoster forms', () => {
  it('renders GetInvolved hub links to Volunteer, Become a Foster, and Sponsor', () => {
    render(
      <MemoryRouter>
        <GetInvolved />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Apply to volunteer' })).toHaveAttribute('href', '/volunteer')
    expect(screen.getByRole('link', { name: 'Apply to foster' })).toHaveAttribute('href', '/become-foster')
    expect(screen.getByRole('link', { name: 'Sponsor an animal' })).toHaveAttribute('href', '/sponsor')
  })

  it('validates 10-digit phone and submits Volunteer signup with p_kind=volunteer', async () => {
    mockRpc.mockResolvedValue({ data: 21, error: null })

    render(
      <MemoryRouter>
        <Volunteer />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Riya' } })
    fireEvent.change(screen.getByLabelText(/Phone number/i), { target: { value: '12345' } })
    fireEvent.change(screen.getByLabelText(/Availability/i), { target: { value: 'Weekends' } })
    fireEvent.click(screen.getByRole('button', { name: 'Submit volunteer application' }))
    expect(screen.getByText('Please enter a valid 10-digit phone number.')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/Phone number/i), { target: { value: '9876543210' } })
    fireEvent.click(screen.getByRole('button', { name: 'Submit volunteer application' }))

    expect(
      await screen.findByText('Volunteer registration submitted! Reference ID: #21'),
    ).toBeInTheDocument()
    expect(mockRpc).toHaveBeenCalledWith('submit_signup', {
      p_kind: 'volunteer',
      p_name: 'Riya',
      p_phone: '9876543210',
      p_email: '',
      p_message: 'Weekends',
    })
  })

  it('submits BecomeFoster signup with p_kind=foster_parent and displays DB errors', async () => {
    mockRpc.mockResolvedValueOnce({ data: null, error: { message: 'Database write failed' } })

    render(
      <MemoryRouter>
        <BecomeFoster />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Kiran' } })
    fireEvent.change(screen.getByLabelText(/Phone number/i), { target: { value: '9876543211' } })
    fireEvent.change(screen.getByLabelText(/Animal preference/i), {
      target: { value: 'Cats / Kittens' },
    })
    fireEvent.change(screen.getByLabelText(/Home environment/i), {
      target: { value: 'Quiet apartment' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Submit foster application' }))

    expect(await screen.findByText('Database write failed')).toBeInTheDocument()

    mockRpc.mockResolvedValueOnce({ data: 22, error: null })
    fireEvent.click(screen.getByRole('button', { name: 'Submit foster application' }))
    expect(
      await screen.findByText('Foster application submitted! Reference ID: #22'),
    ).toBeInTheDocument()
    expect(mockRpc).toHaveBeenLastCalledWith('submit_signup', {
      p_kind: 'foster_parent',
      p_name: 'Kiran',
      p_phone: '9876543211',
      p_email: '',
      p_message: 'Preferred to foster: Cats / Kittens. Quiet apartment',
    })
  })
})

describe('Member 5 – Sponsor page', () => {
  const sponsorable = [
    {
      animal_id: 3,
      name: 'Kaalu',
      species: 'Dog',
      breed: 'Indie',
      photo_url: null,
      current_status: 'under_treatment',
    },
  ]

  it('hides UPI QR before pledge, shows DB error without QR, and reveals QR only after DB confirmation', async () => {
    mockFrom.mockImplementation(() => makeQueryChain({ data: sponsorable, error: null }))

    render(
      <MemoryRouter>
        <Sponsor />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Kaalu')).toBeInTheDocument()
    expect(screen.queryByAltText(/UPI QR code/i)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Sponsor this animal' }))
    fireEvent.change(screen.getByLabelText(/Your name/i), { target: { value: 'Dev' } })
    fireEvent.change(screen.getByLabelText(/Phone number/i), { target: { value: '9888877777' } })

    mockRpc.mockResolvedValueOnce({ data: null, error: { message: 'Pledge rejected by DB' } })
    fireEvent.click(screen.getByRole('button', { name: 'Record sponsorship pledge' }))

    expect(await screen.findByText('Pledge rejected by DB')).toBeInTheDocument()
    expect(screen.queryByAltText(/UPI QR code/i)).not.toBeInTheDocument()

    mockRpc.mockResolvedValueOnce({ data: 35, error: null })
    fireEvent.click(screen.getByRole('button', { name: 'Record sponsorship pledge' }))

    expect(
      await screen.findByText('Sponsorship pledge recorded! Pledge ID: #35'),
    ).toBeInTheDocument()
    expect(screen.getByAltText(/UPI QR code/i)).toBeInTheDocument()
    expect(mockRpc).toHaveBeenLastCalledWith('submit_sponsorship', {
      p_animal_id: 3,
      p_name: 'Dev',
      p_phone: '9888877777',
      p_amount: 500,
      p_frequency: 'one_time',
    })
  })
})

describe('Member 5 – Staff Dashboard & Adoptions', () => {
  it('renders Dashboard Recharts visualizations using fetched data', async () => {
    mockFrom.mockImplementation((table) => {
      if (table === 'v_animal_summary') {
        return makeQueryChain({
          data: [{ current_status: 'available' }, { current_status: 'in_foster' }],
          error: null,
        })
      }
      if (table === 'v_foster_occupancy') {
        return makeQueryChain({
          data: [{ foster_id: 1, name: 'Kadri', current_count: 2, max_capacity: 5, free_spaces: 3, pct_full: 40 }],
          error: null,
        })
      }
      if (table === 'v_vaccinations_due') {
        return makeQueryChain({
          data: [{ animal_id: 1, name: 'Bruno', vaccine_name: 'Rabies', next_due_date: '2026-12-01', due_state: 'OVERDUE' }],
          error: null,
        })
      }
      return makeQueryChain({ count: 2, error: null })
    })

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Animal status breakdown')).toBeInTheDocument()
    expect(screen.getByTestId('recharts-pie-chart')).toBeInTheDocument()
    expect(screen.getAllByTestId('recharts-bar-chart').length).toBe(2)
    expect(screen.getByText('Foster home capacity vs occupancy')).toBeInTheDocument()
  })

  it('shows ConfirmDialog on Approve/Reject and renders v_followups_due in Adoptions', async () => {
    mockFrom.mockImplementation((table) => {
      if (table === 'adoption_requests') {
        return makeQueryChain({
          data: [
            {
              adoption_req_id: 9,
              status: 'pending',
              adopter: { name: 'Adopter X', phone: '9111122222' },
              animals: { animal_id: 2, name: 'Mitti', species: 'Cat' },
            },
          ],
          error: null,
        })
      }
      if (table === 'v_followups_due') {
        return makeQueryChain({
          data: [
            {
              adoption_id: 1,
              adoption_date: '2026-11-10',
              follow_up_date: '2026-12-10',
              animal_id: 6,
              animal_name: 'Moti',
              adopter_name: 'Adopter A',
              adopter_phone: '9111111111',
              follow_up_state: 'OVERDUE',
            },
          ],
          error: null,
        })
      }
      return makeQueryChain({ data: [], error: null })
    })
    mockRpc.mockResolvedValue({ data: 4, error: null })

    render(
      <MemoryRouter>
        <Adoptions />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Follow-ups due (1)')).toBeInTheDocument()
    expect(screen.getByText(/ANM-0006\s+Moti/)).toBeInTheDocument()
    expect(screen.getByText('OVERDUE')).toBeInTheDocument()

    // Test Reject dialog + Cancel first
    const callsBeforeCancel = mockFrom.mock.calls.length
    fireEvent.click(screen.getByRole('button', { name: 'Reject' }))
    expect(screen.getByText('Reject request #9?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(mockFrom.mock.calls.length).toBe(callsBeforeCancel)

    // Test Approve dialog + Confirm
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }))
    expect(screen.getByText('Approve request #9?')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Approve adoption' }))
    await waitFor(() => {
      expect(mockRpc).toHaveBeenCalledWith('approve_adoption', { p_adoption_req_id: 9 })
    })
    expect(await screen.findByText('Request #9 approved. Adoption #4 created.')).toBeInTheDocument()
  })
})
