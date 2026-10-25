'use client'

import { PropsWithChildren, useId, useState } from 'react'
import classNames from 'classnames'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import { faChevronDown } from '@fortawesome/free-solid-svg-icons'

type SidebarNavGroupProps = {
  toggleIcon: IconDefinition
  toggleText: string
} & PropsWithChildren

export default function SidebarNavGroup({
  toggleIcon,
  toggleText,
  children,
}: SidebarNavGroupProps) {
  const [isOpen, setIsOpen] = useState(false)
  const panelId = useId()

  return (
    <li className={classNames('nav-group', { show: isOpen })}>
      <button
        type="button"
        className={classNames('nav-link nav-group-toggle', { collapsed: !isOpen })}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <FontAwesomeIcon className="nav-icon" icon={toggleIcon} fixedWidth />
        <span className="flex-fill text-start">{toggleText}</span>
        <FontAwesomeIcon className="nav-chevron" size="xs" icon={faChevronDown} />
      </button>

      {isOpen && (
        <ul id={panelId} className="nav-group-items list-unstyled">
          {children}
        </ul>
      )}
    </li>
  )
}