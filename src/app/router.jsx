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
], {
  // 끝의 / 를 빼야 /admin 과 /admin/ 이 모두 열린다
  basename: import.meta.env.BASE_URL.replace(/\/$/, ''),
})
