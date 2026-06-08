import { Component } from '@angular/core';

@Component({
  selector: 'app-fullscreen-skeleton',
  standalone: true,
  template: `
    <div class="fixed inset-0 z-30 bg-slate-950/95">
      <div class="flex h-full animate-pulse">
        <div class="hidden w-20 border-r border-slate-800 bg-slate-900 md:block"></div>
        <div class="flex-1 p-6 md:p-8">
          <div class="mb-6 h-9 w-72 rounded-xl bg-slate-800"></div>
          <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            @for (_ of [1, 2, 3, 4]; track $index) {
              <div class="h-28 rounded-xl bg-slate-800"></div>
            }
          </div>
          <div class="mt-6 grid gap-4 xl:grid-cols-2">
            <div class="h-72 rounded-xl bg-slate-800"></div>
            <div class="h-72 rounded-xl bg-slate-800"></div>
          </div>
          <div class="mt-6 h-72 rounded-xl bg-slate-800"></div>
        </div>
      </div>
    </div>
  `
})
export class FullscreenSkeletonComponent {}
