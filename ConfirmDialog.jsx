import { useEffect, useRef } from 'react'

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  const ref = useRef(null) // points at the real <dialog> element

  // Open or close the dialog whenever "open" changes
  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal() // modal: blocks the page behind
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onCancel={(e) => { e.preventDefault(); onCancel() }} // Esc key
      className="m-auto w-full max-w-sm rounded p-5 shadow-lg backdrop:bg-black/50"
    >
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-gray-600">{message}</p>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="border rounded px-4 py-2">
          Cancel
        </button>
        <button type="button" onClick={onConfirm} className="bg-red-600 text-white rounded px-4 py-2">
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
