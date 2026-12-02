'use client';

import { useState } from 'react';
import { Menu } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Sidebar } from './Sidebar';

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <button
            type="button"
            aria-label="Open navigation menu"
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#e9f1ee] text-[#2f7d7e] transition-colors hover:bg-[#dceae5] dark:bg-secondary dark:text-primary lg:hidden"
          />
        }
      >
        <Menu className="size-5" strokeWidth={1.8} />
      </SheetTrigger>
      <SheetContent side="left" className="w-72 border-r border-sidebar-border bg-sidebar p-0">
        <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
        <Sidebar onNavigate={() => setOpen(false)} className="w-full border-r-0" />
      </SheetContent>
    </Sheet>
  );
}
