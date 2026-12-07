import { Link } from 'react-router'
import { PageHeader } from '@/components/shared/PageHeader'
import { buttonVariants } from '@/components/ui/button-variants'

export function NotFoundPage() {
  return (
    <>
      <PageHeader
        title="Page not found"
        description="This address does not match any part of Clarisca."
      />
      <Link to="/" className={buttonVariants()}>
        Go to dashboard
      </Link>
    </>
  )
}
