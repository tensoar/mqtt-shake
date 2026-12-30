import { createHashRouter } from 'react-router'
import { AppShell } from '../components/layout/AppShell'
import { DashboardPage } from '../components/dashboard/DashboardPage'
import { WorkbenchPage } from '../components/workbench/WorkbenchPage'
import { BrokersPage } from '../components/brokers/BrokersPage'
import { SchemasPage } from '../components/schemas/SchemasPage'

export const router = createHashRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'workbench', element: <WorkbenchPage /> },
      { path: 'brokers', element: <BrokersPage /> },
      { path: 'schemas', element: <SchemasPage /> }
    ]
  }
])
