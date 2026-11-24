import type { User } from '../data/demo'

export function Avatar({ user, size }: { user: User; size: number }) {
  return (
    <img
      src={user.avatar}
      alt={user.username}
      width={size}
      height={size}
      style={{ flexShrink: 0, objectFit: 'cover', borderRadius: '50%', boxShadow: 'var(--shadow-soft)' }}
    />
  )
}
