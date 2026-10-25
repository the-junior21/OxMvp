'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import classNames from 'classnames'
import { PropsWithChildren } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { IconDefinition } from '@fortawesome/fontawesome-svg-core'

type SidebarNavItemProps = {
  href: string
  icon?: IconDefinition
} & PropsWithChildren

export default function SidebarNavItem({ href, icon, children }: SidebarNavItemProps) {
  const pathname = usePathname()

  const isExternal = /^https?:\/\//.test(href)
  const isPlaceholder = href === '#'
  const isActive = !isExternal && !isPlaceholder
    && (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <li className="nav-item">
      {/* no legacyBehavior: Link renders the <a> itself */}
      <Link
        href={href}
        className={classNames('nav-link', { active: isActive })}
        {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {icon && <FontAwesomeIcon className="nav-icon" icon={icon} fixedWidth />}
        {children}
      </Link>
    </li>
  )
}