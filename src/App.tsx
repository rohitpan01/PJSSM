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
import { SiteProvider } from './context/SiteContext';
import { AttachmentFile } from './types/site';

export default function App() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<AttachmentFile | null>(null);

  return (
    <SiteProvider>
      <div className="min-h-screen flex flex-col">
        <AdminBar />
        <Navbar onOpenLogin={() => setLoginOpen(true)} />

        <main className="flex-1">
          <HeroSection />
          <AboutAndAcademicsSection />
          <MagazineSection onPreviewFile={setPreviewFile} />
          <EventsAndGallerySection onPreviewFile={setPreviewFile} />
          <NoticesSection onPreviewFile={setPreviewFile} />
        </main>

        <Footer />

        <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
        <DocumentPreviewModal
          file={previewFile}
          onClose={() => setPreviewFile(null)}
        />
        <AdminCustomizerDrawer />
        <ToastContainer />
      </div>
    </SiteProvider>
  );
}
