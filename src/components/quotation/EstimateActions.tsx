import React, { useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  FileDown,
  Link2,
  MessageCircle,
  Printer,
  Share2,
} from 'lucide-react';
import { COMPANY_CONFIG } from '../../config/company.config';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import type { CalculatedEstimate, CustomerDetails, InternalWorkspaceSettings } from '../../types/pricing';
import { createShareableEstimateUrl } from '../../utils/shareUtils';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  copyToClipboard,
} from '../../utils/whatsappUtils';

interface EstimateActionsProps {
  estimate: CalculatedEstimate;
  quoteId: string;
  customerDetails?: Partial<CustomerDetails>;
  projectNotes?: string;
  clientQuotationNotes?: string;
  preserveShareExtras?: boolean;
  sharedAdjustments?: Partial<InternalWorkspaceSettings> | null;
  onSaveEstimate?: () => void;
  calculatorStateForShare: Parameters<typeof createShareableEstimateUrl>[0];
}

export const EstimateActions: React.FC<EstimateActionsProps> = ({
  estimate,
  quoteId,
  customerDetails,
  projectNotes,
  clientQuotationNotes,
  preserveShareExtras = false,
  sharedAdjustments,
  onSaveEstimate,
  calculatorStateForShare,
}) => {
  const isOnline = useOnlineStatus();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const shareInfo = createShareableEstimateUrl(calculatorStateForShare, {
    includeClientQuoteExtras: preserveShareExtras,
    internalSettings: sharedAdjustments,
    deliveryTimeline: estimate.deliveryTimeline,
  });

  const waMessage = buildWhatsAppMessage({
    estimate,
    quoteId,
    customerName: customerDetails?.name,
    projectTitle: customerDetails?.projectTitle,
    projectNotes: projectNotes || customerDetails?.notes,
    shareUrl: shareInfo.isTooLong ? undefined : shareInfo.url,
  });

  const waUrl = buildWhatsAppUrl(waMessage);

  const handleDownloadPdf = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const { downloadQuotePdf } = await import('../../utils/quoteGenerator');
      const filename = downloadQuotePdf({
        estimate,
        quoteId,
        customerDetails,
        projectNotes,
        clientQuotationNotes,
      });
      notify(`Downloaded ${filename}`);
    } catch {
      notify('Unable to create PDF right now. Try Print Quote instead.');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleCopyShareLink = async () => {
    if (shareInfo.isTooLong) {
      const ok = await copyToClipboard(waMessage);
      notify(ok ? 'Estimate summary copied (too many notes for a short link).' : 'Could not copy summary.');
      return;
    }
    const ok = await copyToClipboard(shareInfo.url);
    notify(ok ? 'Estimate link copied.' : 'Could not copy link.');
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share && !shareInfo.isTooLong) {
      try {
        await navigator.share({
          title: `${COMPANY_CONFIG.companyName} Estimate (${quoteId})`,
          text: `${estimate.serviceName} (${estimate.packageName}) — QuadTricks Estimate`,
          url: shareInfo.url,
        });
        return;
      } catch {
        // User cancelled or unsupported; fallback to link copy
      }
    }
    await handleCopyShareLink();
  };

  const handleCopyWhatsAppMessage = async () => {
    const ok = await copyToClipboard(waMessage);
    notify(ok ? 'Project summary copied.' : 'Failed to copy summary.');
  };

  const handleSave = () => {
    onSaveEstimate?.();
    notify('Estimate saved on this device.');
  };

  return (
    <div className="no-print space-y-3">
      {/* Primary WhatsApp CTA */}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => {
            if (!isOnline) {
              e.preventDefault();
              void handleCopyWhatsAppMessage();
            }
          }}
          className="btn-glow flex-1 text-center"
        >
          <MessageCircle className="size-4" />
          <span>Send Estimate on WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={exportingPdf}
          className="btn-glass flex-1"
        >
          <FileDown className="size-4 text-primary" />
          <span>{exportingPdf ? 'Creating PDF...' : 'Download PDF Quote'}</span>
        </button>
      </div>

      {!isOnline && (
        <p className="text-[11px] text-amber-200/90">
          You are offline right now: tapping WhatsApp copies your summary so you can paste and send once you have internet. PDF download works offline.
        </p>
      )}

      {/* Secondary Action Grid */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {onSaveEstimate && (
          <button type="button" onClick={handleSave} className="btn-glass !px-3 !text-xs">
            <BookmarkPlus className="size-4 text-primary" />
            <span>Save Estimate</span>
          </button>
        )}

        <button type="button" onClick={handleCopyShareLink} className="btn-glass !px-3 !text-xs">
          <Link2 className="size-4 text-accent" />
          <span>{shareInfo.isTooLong ? 'Copy Summary' : 'Copy Link'}</span>
        </button>

        <button type="button" onClick={handleNativeShare} className="btn-glass !px-3 !text-xs">
          <Share2 className="size-4 text-accent" />
          <span>Share</span>
        </button>

        <button
          type="button"
          onClick={handleCopyWhatsAppMessage}
          className="btn-glass !px-3 !text-xs"
        >
          <Copy className="size-4 text-muted-foreground" />
          <span>Copy Summary</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-[44px] items-center gap-1.5 hover:text-foreground cursor-pointer"
        >
          <Printer className="size-3.5" />
          <span>Print Quote</span>
        </button>

        <span className="font-mono text-[11px]">
          WhatsApp: {COMPANY_CONFIG.whatsapp.display}
        </span>
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-100"
        >
          <Check className="size-4 shrink-0 text-emerald-300" />
          <span>{feedback}</span>
        </div>
      )}
    </div>
  );
};
