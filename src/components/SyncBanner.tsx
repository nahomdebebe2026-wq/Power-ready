import { AlertCircle, CheckCircle2, Clock, RefreshCw, WifiOff } from 'lucide-react';
import type { SyncStatusInfo } from '../types/models';
import type { TranslationDictionary } from '../i18n/translations';

interface SyncBannerProps {
  sync: SyncStatusInfo;
  t: TranslationDictionary;
  isDemo: boolean;
  onRefresh: () => void;
  onRetry: () => void;
}

function formatSyncTime(iso: string | null, neverText: string): string {
  if (!iso) return neverText;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return neverText;
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function SyncStatusControl({ sync, t, isDemo, onRefresh, onRetry }: SyncBannerProps) {
  if (isDemo) {
    return (
      <span className="text-xs font-medium text-[#7A4B00] whitespace-nowrap">
        {t.demoBadge}
      </span>
    );
  }

  let icon = <CheckCircle2 className="w-3.5 h-3.5 text-[#0F6A5B] shrink-0" aria-hidden="true" />;
  let label = t.sync.synced;
  let textColor = 'text-[#0F6A5B]';

  if (sync.state === 'saving') {
    icon = <RefreshCw className="w-3.5 h-3.5 text-[#4B5B6E] shrink-0 animate-spin" aria-hidden="true" />;
    label = t.sync.saving;
    textColor = 'text-[#334155]';
  } else if (sync.state === 'pending_sync') {
    icon = <Clock className="w-3.5 h-3.5 text-[#B4690E] shrink-0" aria-hidden="true" />;
    label = sync.pendingCount > 0 ? `${t.sync.pendingSync} (${sync.pendingCount})` : t.sync.pendingSync;
    textColor = 'text-[#8C520B]';
  } else if (sync.state === 'offline_cached' || !sync.isOnline) {
    icon = <WifiOff className="w-3.5 h-3.5 text-[#B4690E] shrink-0" aria-hidden="true" />;
    label = t.sync.offlineCached;
    textColor = 'text-[#8C520B]';
  } else if (sync.state === 'sync_failed') {
    icon = <AlertCircle className="w-3.5 h-3.5 text-[#B42318] shrink-0" aria-hidden="true" />;
    label = t.sync.syncFailed;
    textColor = 'text-[#B42318]';
  }

  const timeLabel = formatSyncTime(sync.lastSyncedAt, t.sync.neverSynced);

  return (
    <div className="flex items-center gap-3 text-xs" role="status" aria-live="polite">
      <div className={`flex items-center gap-1.5 font-medium whitespace-nowrap ${textColor}`}>
        {icon}
        <span>{label}</span>
      </div>
      <span className="hidden lg:inline text-[#8B97A8] whitespace-nowrap" aria-hidden="true">
        ·
      </span>
      <span className="hidden lg:inline text-[#5C6B7D] tabular-nums whitespace-nowrap">
        {sync.fromCache ? `${t.sync.cachedLabel}: ${timeLabel}` : `${t.sync.lastSynced}: ${timeLabel}`}
      </span>
      {sync.state === 'sync_failed' ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#B42318] border border-[#F3C6C2] bg-white rounded-md hover:bg-[#FEF3F2] transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3 h-3" aria-hidden="true" />
          <span>{t.sync.retry}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onRefresh}
          disabled={!sync.isOnline || sync.state === 'saving'}
          title={sync.isOnline ? t.sync.onlineTitle : t.sync.offlineTitle}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#334155] border border-[#D8DEE6] bg-white rounded-md hover:bg-[#F3F6F9] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3 h-3" aria-hidden="true" />
          <span>{t.sync.refresh}</span>
        </button>
      )}
    </div>
  );
}
