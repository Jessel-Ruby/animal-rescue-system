import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

let authValue

vi.mock('../src/context/useAuth', () => ({
  useAuth: () => authValue,
}))

import ProtectedRoute from '../src/components/ProtectedRoute'

beforeEach(() => {
  authValue = {
    session: null,
    employee: null,
    loading: false,
  }
})

describe('Member 1 – protected staff routes', () => {
  it('redirects anonymous users to staff login', () => {
    render(
      <MemoryRouter initialEntries={['/staff/dashboard']}>
        <Routes>
          <Route
            path="/staff/dashboard"
            element={
              <ProtectedRoute>
                <div>Dashboard</div>
              </ProtectedRoute>
            }
          />
          <Route path="/staff/login" element={<div>Staff login</div>} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText('Staff login')).toBeInTheDocument()
  })

  it('redirects foster users away from admin pages', () => {
    authValue = {
      session: { user: { email: 'foster1@rescue.test' } },
      employee: { emp_id: 4, foster_id: 2, name: 'Foster One', role: 'foster' },
      loading: false,
    }

    render(
      <MemoryRouter initialEntries={['/staff/admin']}>
        <Routes>
          <Route
            path="/staff/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <div>Admin</div>
              </ProtectedRoute>
            }
          />
          <Route path="/staff/my-home" element={<div>My foster home</div>} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText('My foster home')).toBeInTheDocument()
  })

  it('blocks volunteers from admin pages', () => {
    authValue = {
      session: { user: { email: 'vol1@rescue.test' } },
      employee: { emp_id: 3, foster_id: null, name: 'Volunteer One', role: 'volunteer' },
      loading: false,
    }

    render(
      <MemoryRouter initialEntries={['/staff/admin']}>
        <ProtectedRoute roles={['admin']}>
          <div>Admin</div>
        </ProtectedRoute>
      </MemoryRouter>,
    )

    expect(screen.getByText('You do not have permission for this page.')).toBeInTheDocument()
  })
})
