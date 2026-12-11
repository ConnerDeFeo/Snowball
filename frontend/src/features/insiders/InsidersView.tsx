import LoadState from '../../shared/LoadState'
import TransactionsTable from './TransactionsTable'
import type { TickerData } from '../../hooks/useTickerData'
import type { InsiderFiling } from '../../services/types/InsidersTypes'

interface InsidersViewProps {
  list: TickerData<InsiderFiling>
  fetching: boolean
}

function InsidersView({ list, fetching }: InsidersViewProps) {
  return (
    <LoadState list={list} fetching={fetching} errorTitle="Couldn't load insider filings" emptyTitle="No insider filings yet" emptyText="Fetch filings to see insider transactions here.">
      {() => <TransactionsTable filings={list.data} />}
    </LoadState>
  )
}

export default InsidersView
