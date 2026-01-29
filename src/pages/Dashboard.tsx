import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { useDashboard } from '../queries/dashboard'
import { useReps } from '../queries/reps'
import { formatDate } from '../lib/utils'
import { useAuth } from '../lib/auth'

const Dashboard = () => {
  const { data, isLoading, error } = useDashboard()
  const { data: reps } = useReps(true)
  const { profile } = useAuth()

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <p className="kicker">Overview</p>
          <div className="h-10 w-64 rounded-xl bg-white/10 animate-pulse" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="h-28 animate-pulse" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="h-64 animate-pulse" />
          <Card className="h-64 animate-pulse" />
        </div>
        <Card className="h-48 animate-pulse" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <Card className="border border-danger/40">
        <p className="text-sm font-semibold text-white">Dashboard unavailable</p>
        <p className="text-xs text-danger">Check your Supabase connection and try again.</p>
      </Card>
    )
  }

  const repName = (repId: string) =>
    reps?.find((rep) => rep.id === repId)?.name ?? 'Unassigned'

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <p className="kicker">Overview</p>
        <h2 className="section-title">Performance intelligence</h2>
        <p className="section-subtitle">Track momentum across your pipeline.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Records', value: data.total },
          { label: 'New This Week', value: data.newThisWeek },
          { label: 'Presentation Sent', value: data.presentationSent },
          { label: 'Overdue Follow-ups', value: data.overdue },
        ].map((item) => (
          <Card key={item.label} className="space-y-2 rise-in">
            <p className="text-xs uppercase tracking-[0.2em] text-white/70">{item.label}</p>
            <p className="font-display text-3xl text-white">{item.value}</p>
            <p className="text-xs text-white/70">Updated {new Date().toLocaleTimeString()}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4 rise-in">
          <div>
            <p className="kicker">Pipeline</p>
            <h3 className="font-display text-2xl text-white">Status distribution</h3>
          </div>
          <div className="space-y-3">
            {Object.entries(data.statusCounts).length === 0 ? (
              <p className="text-sm text-white/70">No records yet.</p>
            ) : (
              Object.entries(data.statusCounts).map(([status, count]) => {
                const percent = data.total ? (count / data.total) * 100 : 0
                return (
                  <div key={status} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>{status}</span>
                      <span className="text-white/70">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10">
                      <div
                        className="h-2 rounded-full bg-accent"
                        style={{ width: `${Math.min(100, percent)}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </Card>

        <Card className="space-y-4 rise-in">
          <div>
            <p className="kicker">Team</p>
            <h3 className="font-display text-2xl text-white">Rep activity</h3>
          </div>
          <div className="space-y-3">
            {Object.entries(data.repCounts).length === 0 ? (
              <p className="text-sm text-white/70">No activity yet.</p>
            ) : (
              Object.entries(data.repCounts).map(([repId, count]) => {
                const percent = data.total ? (count / data.total) * 100 : 0
                return (
                  <div key={repId} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>{repName(repId)}</span>
                      <span className="text-white/70">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10">
                      <div
                        className="h-2 rounded-full bg-[#ff9a3c]"
                        style={{ width: `${Math.min(100, percent)}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </Card>
      </div>

      <Card className="space-y-4 rise-in">
        <div>
          <p className="kicker">Recent</p>
          <h3 className="font-display text-2xl text-white">Latest updates</h3>
        </div>
        <div className="space-y-3">
          {data.recent.length === 0 ? (
            <p className="text-sm text-white/70">No activity yet.</p>
          ) : null}
          {data.recent.map((record) => (
            <div
              key={record.id}
              className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-white">{record.customer_name}</p>
                <p className="text-xs text-white/70">Status: {record.status}</p>
              </div>
              <p className="text-xs text-white/70">{formatDate(record.updated_at)}</p>
            </div>
          ))}
        </div>
      </Card>

      {profile?.role === 'admin' ? (
        <Card className="flex flex-wrap items-center justify-between gap-4 rise-in">
          <div>
            <p className="kicker">Settings</p>
            <h3 className="font-display text-2xl text-white">Manage reps & products</h3>
            <p className="text-sm text-white/70">
              Add new reps or products to keep dropdowns current.
            </p>
          </div>
          <Link to="/settings">
            <Button variant="secondary">Open Settings</Button>
          </Link>
        </Card>
      ) : null}
    </div>
  )
}

export default Dashboard
