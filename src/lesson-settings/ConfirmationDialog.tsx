import { useRef } from 'react'
import { Button, Dialog, DialogContent } from '@edcity-bnc/design-system'

interface ConfirmationDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  cancelLabel: string
  closeLabel: string
  returnFocus: HTMLElement | null
  fallbackFocusId?: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmationDialog(props: ConfirmationDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)

  return (
    <Dialog open={props.open} onOpenChange={(open) => { if (!open) props.onCancel() }}>
      <DialogContent
        title={props.title}
        description={props.description}
        closeLabel={props.closeLabel}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          cancelRef.current?.focus()
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          if (props.returnFocus?.isConnected) props.returnFocus.focus()
          else if (props.fallbackFocusId) document.getElementById(props.fallbackFocusId)?.focus()
        }}
        footer={
          <>
            <Button ref={cancelRef} variant="outline" onClick={props.onCancel}>{props.cancelLabel}</Button>
            <Button variant="destructive" onClick={props.onConfirm}>{props.confirmLabel}</Button>
          </>
        }
      />
    </Dialog>
  )
}
