import { Container } from 'react-bootstrap'
import React from 'react'
import SidebarProvider from '@/src/components/Layout/Dashboard/SidebarProvider'
import SidebarOverlay from '@/src/components/Layout/Dashboard/Sidebar/SidebarOverlay'
import Sidebar from '@/src/components/Layout/Dashboard/Sidebar/Sidebar'
import SidebarNav from '@/src/components/Layout/Dashboard/Sidebar/SidebarNav'
import Header from '@/src/components/Layout/Dashboard/Header/Header'
import Footer from '@/src/components/Layout/Dashboard/Footer/Footer'

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <SidebarOverlay />
      <Sidebar>
        <SidebarNav />
      </Sidebar>

      <div className="wrapper d-flex flex-column min-vh-100">
        <Header />

        <div className="body flex-grow-1 px-sm-2 mb-4">
          <Container fluid="lg">
            {children}
          </Container>
        </div>

        <Footer />
      </div>

      <SidebarOverlay />
    </SidebarProvider>
  )
}
