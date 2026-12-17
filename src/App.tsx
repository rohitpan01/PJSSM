/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AboutAndAcademicsSection } from './components/AboutAndAcademicsSection';
import { AdminBar } from './components/AdminBar';
import { AdminCustomizerDrawer } from './components/AdminCustomizerDrawer';
import { EventsAndGallerySection } from './components/EventsAndGallerySection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MagazineSection } from './components/MagazineSection';
import { DocumentPreviewModal, LoginModal, ToastContainer } from './components/Modals';
import { Navbar } from './components/Navbar';
import { NoticesSection } from './components/NoticesSection';
import { SiteProvider, useSite } from './context/SiteContext';
import { AttachmentFile } from './types/site';

function LiveLoadingSkeleton() {
  return (
    <div
      className="min-h-[75vh] py-12 lg:py-16"
      style={{ backgroundColor: 'var(--pjssm-cream)' }}
      aria-busy="true"
      aria-label="Loading live school content"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            <div className="h-4 w-72 bg-stone-200 rounded" />
            <div className="h-5 w-80 bg-amber-200/70 rounded" />
            <div className="h-14 w-full max-w-xl bg-stone-300/80 rounded" />
            <div className="h-20 w-full max-w-2xl bg-stone-200 rounded" />
            <div className="flex gap-4 pt-2">
              <div className="h-11 w-36 bg-amber-300/80 rounded-lg" />
              <div className="h-11 w-44 bg-stone-200 rounded-lg" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="h-80 w-full bg-stone-200 rounded-xl border border-stone-300/60" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-stone-200">
          <div className="h-48 bg-white border border-stone-200 rounded-xl p-6" />
          <div className="h-48 bg-white border border-stone-200 rounded-xl p-6" />
          <div className="h-48 bg-white border border-stone-200 rounded-xl p-6" />
        </div>
      </div>
    </div>
  );
}

function AppShell() {
  const { isLoadingLive } = useSite();
  const [loginOpen, setLoginOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<AttachmentFile | null>(null);

  return (
    <div className="min-h-screen flex flex-col">
      <AdminBar />
      <Navbar onOpenLogin={() => setLoginOpen(true)} />

      <main className="flex-1">
        {isLoadingLive ? (
          <LiveLoadingSkeleton />
        ) : (
          <>
            <HeroSection />
            <AboutAndAcademicsSection />
            <MagazineSection onPreviewFile={setPreviewFile} />
            <EventsAndGallerySection onPreviewFile={setPreviewFile} />
            <NoticesSection onPreviewFile={setPreviewFile} />
          </>
        )}
      </main>

      <Footer />

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      <DocumentPreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
      <AdminCustomizerDrawer />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <AppShell />
    </SiteProvider>
  );
}
