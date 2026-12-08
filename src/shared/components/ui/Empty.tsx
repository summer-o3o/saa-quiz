import { Link } from 'react-router'
import { Card } from './Card'

export const Empty = ({ title, desc, to, cta }: { title: string; desc?: string; to?: string; cta?: string }) => {
  return (
    <Card className="mt-6 text-center">
      <p className="text-lg font-bold">{title}</p>
      {desc && <p className="mt-1 text-sm text-muted">{desc}</p>}
      {to && cta && (
        <Link to={to} className="mt-4 inline-flex min-h-11 items-center rounded-2xl bg-primary px-5 font-semibold text-on-primary">
          {cta}
        </Link>
      )}
    </Card>
  )
}
