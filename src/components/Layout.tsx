import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import Button from './ui/Button'
import Badge from './ui/Badge'
import { cn } from '../lib/utils'

const Layout = () => {
  const { profile, signOut } = useAuth()

  const navItems = [
    { to: '/', label: 'Dashboard', adminOnly: false },
    { to: '/crm', label: 'CRM', adminOnly: false },
    { to: '/settings', label: 'Settings', adminOnly: true },
  ]

  return (
    <div className="min-h-screen fade-in">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-6 lg:flex-row lg:gap-8 lg:px-8">
        <aside className="section-card flex w-full flex-col justify-between gap-6 lg:w-64">
          <div className="space-y-6">
            <div className="space-y-1">
              <p className="kicker">Dynk</p>
              <h1 className="font-display text-xl text-white">Vault CRM</h1>
              <p className="text-xs text-white/70">Revenue intelligence suite</p>
            </div>
            <nav className="grid gap-2">
              {navItems
                .filter((item) => !item.adminOnly || profile?.role === 'admin')
                .map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] transition-all duration-200',
                        isActive
                          ? 'border-accent/70 bg-accent/15 text-accent'
                          : 'border-white/15 text-white/80 hover:border-accent/50 hover:text-accent',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span>{item.label}</span>
                        {isActive ? (
                          <span className="h-2 w-2 rounded-full bg-accent" />
                        ) : null}
                      </>
                    )}
                  </NavLink>
                ))}
            </nav>
          </div>
          <div className="space-y-4 border-t border-white/10 pt-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-white/70">
                <p className="uppercase tracking-[0.2em]">Signed In</p>
                <p className="text-white">{profile?.full_name ?? 'Loading...'}</p>
              </div>
              {profile?.role ? (
                <Badge tone={profile.role === 'admin' ? 'accent' : 'neutral'}>
                  {profile.role}
                </Badge>
              ) : null}
            </div>
            <Button variant="secondary" size="sm" onClick={signOut}>
              Sign out
            </Button>
          </div>
        </aside>

        <div className="flex-1 space-y-6">
          <header className="section-card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="kicker">Workspace</p>
              <p className="text-sm text-white/70">Pipeline management</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-white/70">
                {new Date().toLocaleDateString()}
              </span>
            </div>
          </header>
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default Layout
