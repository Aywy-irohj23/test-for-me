import React from 'react';

interface MobileShellProps {
  children: React.ReactNode;
}

export default function MobileShell({ children }: MobileShellProps) {
  return (
    <div className="min-h-screen flex justify-center items-center bg-light-gray">
      <div className="w-full max-w-[393px] h-[844px] bg-white rounded-[32px] shadow-xl overflow-hidden flex flex-col relative">
        {children}
      </div>
    </div>
  );
}

