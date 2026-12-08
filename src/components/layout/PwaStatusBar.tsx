import React, { useState } from 'react';
import { Download, RefreshCw, Share, WifiOff, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { usePwaInstall } from '../../hooks/usePwaInstall';

export const PwaStatusBar: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { canInstallNatively, isIosSafari, promptInstall } = usePwaInstall();
  const [dismissInstallHint, setDismissInstallHint] = useState(false);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW();

  const hasBanner =
    !isOnline ||
    needRefresh ||
    offlineReady ||
    (!dismissInstallHint && (canInstallNatively || isIosSafari));

  if (!hasBanner) return null;

  return (
    <div className="no-print mx-auto mb-4 flex max-w-7xl flex-col gap-2 px-3 sm:px-4">
      {!isOnline && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100"
        >
          <span className="flex items-center gap-2 font-medium">
            <WifiOff className="size-4 shrink-0 text-amber-300" />
            You are offline — you can still calculate prices, check saved estimates, and download PDFs. Sharing on WhatsApp needs internet.
          </span>
        </div>
      )}

      {needRefresh && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/40 bg-primary/15 px-4 py-2.5 text-xs text-foreground">
          <span className="font-medium">
            An updated version of QuadTricks Estimate is ready.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateServiceWorker(true)}
              className="btn-glow !min-h-[44px] !px-4 !py-1.5 !text-xs"
            >
              <RefreshCw className="size-3.5" />
              Update Now
            </button>
            <button
              type="button"
              onClick={() => setNeedRefresh(false)}
              aria-label="Dismiss update notification"
              className="grid size-11 place-items-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}

      {offlineReady && !needRefresh && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-100">
          <span>Saved on this device — QuadTricks Estimate now works even without internet.</span>
          <button
            type="button"
            onClick={() => setOfflineReady(false)}
            aria-label="Dismiss offline ready notice"
            className="grid size-11 place-items-center rounded-lg text-emerald-200 hover:bg-emerald-500/20 cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {!dismissInstallHint && canInstallNatively && (
        <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-xs">
          <span className="text-muted-foreground">
            Save <strong className="text-foreground">QuadTricks Estimate</strong> to your device for quick access anytime.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void promptInstall()}
              className="btn-glow !min-h-[44px] !px-4 !py-1.5 !text-xs"
            >
              <Download className="size-3.5" />
              Install App
            </button>
            <button
              type="button"
              onClick={() => setDismissInstallHint(true)}
              aria-label="Dismiss install prompt"
              className="grid size-11 place-items-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}

      {!dismissInstallHint && isIosSafari && !canInstallNatively && (
        <div className="glass flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-xs">
          <span className="flex items-center gap-2 text-muted-foreground">
            <Share className="size-4 shrink-0 text-primary" />
            Install on iPhone/iPad: tap Safari&apos;s <strong className="text-foreground">Share</strong> button and choose <strong className="text-foreground">Add to Home Screen</strong>.
          </span>
          <button
            type="button"
            onClick={() => setDismissInstallHint(true)}
            aria-label="Dismiss iOS install tip"
            className="grid size-11 shrink-0 place-items-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
};
