'use client'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faAngleLeft, faTimes } from '@fortawesome/free-solid-svg-icons'
import React from 'react'
import classNames from 'classnames'
import { Button } from 'react-bootstrap'
import { useSidebar } from '@/src/components/Layout/Dashboard/SidebarProvider'
import { useIsNarrow } from '@/src/hooks/useIsNarrow'
import './Sidebar.css'

export default function Sidebar({ children }: { children: React.ReactNode }) {
  const { showSidebarState: [isShowSidebar, setIsShowSidebar] } = useSidebar()
  const isNarrow = useIsNarrow()

  const toggleIsNarrow = () => {
    localStorage.setItem('isNarrow', String(!isNarrow))
    window.dispatchEvent(new Event('isNarrowChange'))
  }

  return (
    <div
      id="sidebar"
      className={classNames('sidebar app-sidebar d-flex flex-column position-fixed h-100', {
        'sidebar-narrow': isNarrow,
        show: isShowSidebar,
      })}
    >
      <div className="app-sidebar-brand">
        <span className="app-sidebar-brand-full">OX Admin</span>
        <span className="app-sidebar-brand-narrow">OX</span>

        <button
          type="button"
          className="app-sidebar-close"
          aria-label="Close sidebar"
          onClick={() => setIsShowSidebar(false)}
        >
          <FontAwesomeIcon icon={faTimes} />
        </button>
      </div>

      <nav
        className="app-sidebar-nav flex-fill"
        onClick={(e) => {
          // close the mobile drawer after picking a page (but not when opening a group)
          const link = (e.target as HTMLElement).closest('a')
          if (link && !link.closest('.nav-group-toggle')) setIsShowSidebar(false)
        }}
      >
        {children}
      </nav>

      <Button
        variant="link"
        type="button"
        className="app-sidebar-toggler d-none d-lg-block rounded-0 shadow-none"
        aria-label="Collapse sidebar"
        onClick={toggleIsNarrow}
      >
        <FontAwesomeIcon className="sidebar-toggler-chevron" icon={faAngleLeft} fontSize={20} />
      </Button>
    </div>
  )
}