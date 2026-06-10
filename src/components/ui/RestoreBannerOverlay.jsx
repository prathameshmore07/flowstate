import { useUIStore } from '../../store/uiStore';
import { useHistoryStore } from '../../store/historyStore';

export function RestoreBannerOverlay() {
  const records = useHistoryStore((state) => state.records);
  const dismissed = useUIStore((state) => state.restoreBannerDismissed);
  const dismissRestoreBanner = useUIStore((state) => state.dismissRestoreBanner);

  if (dismissed || records.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[150] flex max-w-xs items-start gap-3 rounded-panel border border-fs-iris-400/30 bg-fs-elevated px-4 py-3 shadow-overlay">
      <div className="min-w-0 flex-1">
        <p className="text-body font-medium text-fs-text-1">Session restored</p>
        <p className="mt-0.5 text-caption text-fs-text-2">
          {records.length} action{records.length !== 1 ? 's' : ''} from your last session.
        </p>
      </div>
      <button
        type="button"
        className="shrink-0 text-caption text-fs-text-3 hover:text-fs-text-1"
        onClick={dismissRestoreBanner}
        aria-label="Dismiss session restore notification"
      >
        Got it
      </button>
    </div>
  );
}
