import { useEffect, useState } from 'react'
import Card from '../../shared/Card'
import Button from '../../shared/Button'
import TextInput from '../../shared/TextInput'
import Spinner from '../../shared/Spinner'
import EmptyState from '../../shared/EmptyState'
import QuestionList from './QuestionList'
import * as ChecklistService from '../../services/ChecklistService'
import { errorMessage } from '../../services/API'
import { useToast } from '../../hooks/useToast'
import { useConfirm } from '../../hooks/useConfirm'
import { useSelectedCategory } from '../../hooks/useSelectedCategory'
import type { useChecklist } from '../../hooks/useChecklist'

interface CategoryEditorProps {
  categoryId: string
  checklist: ReturnType<typeof useChecklist>
}

function CategoryEditor({ categoryId, checklist }: CategoryEditorProps) {
  const { select } = useSelectedCategory()
  const { showToast } = useToast()
  const category = checklist.categories.find((c) => c.id === categoryId)

  const [name, setName] = useState(category?.name ?? '')
  const [busy, setBusy] = useState(false)
  const { confirming, confirm, reset } = useConfirm()

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resets the local form when the selected category changes
    setName(category?.name ?? '')
    reset()
  }, [category?.id, category?.name, reset])

  if (!category) {
    return <EmptyState title="Category not found" description="It may have been deleted." />
  }

  async function handleSave() {
    setBusy(true)
    try {
      await ChecklistService.patchCategory(category!.id, { name: name.trim() })
      await checklist.refresh()
    } catch (err) {
      showToast({ kind: 'error', message: errorMessage(err, 'Failed to save category') })
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!confirm()) return
    setBusy(true)
    try {
      await ChecklistService.deleteCategory(category!.id)
      await checklist.refresh()
      select(null)
    } catch (err) {
      showToast({ kind: 'error', message: errorMessage(err, 'Failed to delete category') })
    } finally {
      setBusy(false)
      reset()
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <TextInput value={name} onChange={setName} placeholder="Category name" />
        <div className="mt-4 flex items-center gap-3">
          <Button onClick={handleSave} disabled={busy || !name.trim() || name.trim() === category.name}>
            {busy ? <Spinner /> : 'Save name'}
          </Button>
          <Button variant="ghost" onClick={handleDelete} disabled={busy}>
            {confirming ? 'Confirm delete' : 'Delete category'}
          </Button>
        </div>
      </Card>
      <QuestionList category={category} onChanged={checklist.refresh} />
    </div>
  )
}

export default CategoryEditor
