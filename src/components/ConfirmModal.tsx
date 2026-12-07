interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0E1624]/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm rounded-2xl border border-[#E8E5DE] bg-white p-6 shadow-2xl dark:border-[#34476A] dark:bg-[#172B4D]">
        <h2 id="confirm-modal-title" className="font-display text-lg font-bold text-[#263244] dark:text-[#F8F6F0]">
          {title}
        </h2>
        <p className="mt-2 text-sm text-[#5A687C] dark:text-[#B4C7F1]">{message}</p>

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="whitespace-nowrap rounded-xl border border-[#E8E5DE] bg-[#F2EFE7] px-4 py-2.5 text-sm font-semibold text-[#263244] transition-colors hover:bg-[#ECE8DF] dark:border-[#34476A] dark:bg-[#1D3052] dark:text-[#F8F6F0] dark:hover:bg-[#283D61]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="whitespace-nowrap rounded-xl bg-[#BA1A1A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#93000A] dark:bg-[#FFB4AB] dark:text-[#690005]"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
