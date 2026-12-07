'use client';

import { AlertTriangle, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

const EmergencyBanner = () => {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push('/report?emergency=true')}
      className="w-full flex items-center gap-3 p-3 rounded-xl bg-critical/10 border border-critical/20 transition-all duration-200 active:scale-[0.98]"
    >
      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-critical/20">
        <AlertTriangle className="w-5 h-5 text-critical animate-pulse" />
      </div>
      <div className="flex-1 text-left">
        <h4 className="font-semibold text-sm text-critical">
          Emergency Issue?
        </h4>
        <p className="text-xs text-critical/80">
          Flooding, road collapse, open manholes
        </p>
      </div>
      <ChevronRight className="w-4 h-4 text-critical" />
    </button>
  );
};

export default EmergencyBanner;
