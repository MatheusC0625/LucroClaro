import { Link } from 'react-router-dom'
import { useAccount } from '../../hooks/useAccount'

export function SyncBar() {
  const { conflict } = useAccount()

  if (!conflict) return null

  return (
    <p role="alert" className="border-b border-amber-100 bg-amber-50 px-4 py-2 text-center text-sm text-amber-900">
      Os dados deste aparelho e os da sua conta são diferentes.{' '}
      <Link to="/conta" className="font-semibold underline">
        Escolher quais ficam
      </Link>
    </p>
  )
}
