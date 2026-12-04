interface AdSlotZoneProps {
  zoneId: string;
  placement: 'editorial-divider' | 'article-footer';
  /**
   * Remains unactivated (`false`) until an approved AdSense ad-unit slot ID
   * is explicitly enabled. Prevents empty placeholder boxes or fake ads while
   * keeping responsive informational container geometry cleanly prepared.
   */
  slotId?: string;
}

export function AdSlotZone({
  zoneId,
  placement,
  slotId,
}: AdSlotZoneProps) {
  if (!slotId) {
    return (
      <aside
        data-ad-zone={zoneId}
        data-ad-placement={placement}
        data-ad-status="prepared-inactive"
        hidden
        aria-hidden="true"
      />
    );
  }

  return (
    <aside
      data-ad-zone={zoneId}
      data-ad-placement={placement}
      aria-label="Advertisement"
      className="my-10 mx-auto w-full max-w-4xl overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-center"
    >
      <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-slate-400">
        Advertisement
      </p>
      <ins
        className="adsbygoogle block w-full min-h-[90px]"
        data-ad-client="ca-pub-1621341797565931"
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
