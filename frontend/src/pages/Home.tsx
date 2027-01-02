import AppShell from '../shared/layout/AppShell'
import TickerSearch from '../shared/TickerSearch'

function Home() {
  return (
    <AppShell>
      <div className="flex h-full flex-col items-center justify-center gap-6 px-6 pb-16">
        <TickerSearch large autoFocus />
      </div>
    </AppShell>
  )
}

export default Home
