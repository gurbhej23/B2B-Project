import React, { ReactNode } from 'react';
import { X, ArrowLeft } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidthClass?: string;
  fullScreenOnMobile?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-xl',
  fullScreenOnMobile = true,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4 !m-0 touch-scroll">
      <div
        className={`bg-white shadow-2xl border border-[#F0E0D5] w-full ${maxWidthClass} flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 ${
          fullScreenOnMobile
            ? 'h-full sm:h-auto max-h-screen sm:max-h-[90vh] rounded-none sm:rounded-2xl sm:my-auto'
            : 'max-h-[92vh] rounded-2xl my-auto p-0 m-2 sm:m-auto'
        }`}
      >
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-[#F0E0D5] flex items-center justify-between bg-[#FFF8F3] flex-shrink-0 sticky top-0 z-10">
          <div className="flex items-center gap-2.5 min-w-0 pr-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back / Close"
              className="sm:hidden p-1.5 -ml-1 text-[#292929] hover:text-[#F47732] rounded-lg hover:bg-[#FFF1E8] transition-colors flex-shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h3 className="font-bold text-[#292929] text-sm sm:text-lg truncate">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="text-[#737373] hover:text-[#F47732] rounded-lg p-1.5 hover:bg-[#FFF1E8] border border-transparent hover:border-[#F0E0D5] transition-colors flex-shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-3.5 sm:p-6 bg-white overflow-y-auto touch-scroll flex-1">{children}</div>
      </div>
    </div>
  );
};
