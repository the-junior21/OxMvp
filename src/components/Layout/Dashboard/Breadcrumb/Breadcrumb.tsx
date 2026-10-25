import { Breadcrumb as BSBreadcrumb, BreadcrumbItem } from 'react-bootstrap'
import { getDictionary } from '@/src/locales/dictionary'

export default async function Breadcrumb() {
  const dict = await getDictionary()
  return (
    <BSBreadcrumb listProps={{ className: 'mb-0 align-items-center' }}>
      <BreadcrumbItem
        linkProps={{ className: 'text-decoration-none text-secondary' }}
        href="/"
      >
        {dict.breadcrumb.home}
      </BreadcrumbItem>
      <BreadcrumbItem
        linkProps={{ className: 'text-decoration-none text-secondary' }}
        href="/"
      >
        {dict.breadcrumb.library}
      </BreadcrumbItem>
      <BreadcrumbItem active         linkProps={{ className: 'text-decoration-none text-secondary' }}
>{dict.breadcrumb.data}</BreadcrumbItem>
    </BSBreadcrumb>
  )
}
