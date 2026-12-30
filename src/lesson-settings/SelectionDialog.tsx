import type { ReactNode } from 'react'
import { Button, Dialog, DialogContent } from '@edcity-bnc/design-system'

interface SelectionDialogProps {
  title: string
  description: string
  children: ReactNode
  returnFocus: HTMLElement
  onInitialFocus: () => void
  onCancel: () => void
  onApply: () => void
}

export function SelectionDialog(props: SelectionDialogProps) {
  return (
    <Dialog open onOpenChange={(open) => { if (!open) props.onCancel() }}>
      <DialogContent
        className="lesson-selection-dialog"
        title={props.title}
        description={props.description}
        closeLabel={'Close'}
        onPointerDownOutside={(event) => event.preventDefault()}
        onOpenAutoFocus={(event) => { event.preventDefault(); props.onInitialFocus() }}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          if (props.returnFocus.isConnected) props.returnFocus.focus()
        }}
        footer={
          <>
            <Button variant="outline" onClick={props.onCancel}>{'Cancel'}</Button>
            <Button onClick={props.onApply}>{'Apply selections'}</Button>
          </>
        }
      >
        {props.children}
      </DialogContent>
    </Dialog>
  )
}
