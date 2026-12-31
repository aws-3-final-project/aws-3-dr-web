import { createBrowserRouter, Navigate } from 'react-router'
import { DashboardLayout } from '@/routes/layouts/DashboardLayout'
import { DashboardPage } from '@/pages/dr/DashboardPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <DashboardLayout />,
    children: [{ index: true, element: <DashboardPage /> }],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
