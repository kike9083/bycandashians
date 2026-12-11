import React, { useState, useEffect } from 'react';
import { View } from './types';
import { Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { Catalog } from './components/Catalog';
import { Gallery } from './components/Gallery';
import { Contact } from './components/Contact';
import { AIGenerator } from './components/AIGenerator';
import { Footer } from './components/Footer';
import { PrivacyPolicy, TermsOfService } from './components/Legal';
import { AdminLogin } from './components/AdminLogin';
import { LandingPage } from './components/LandingPage';
import { History } from './components/History';
import { CRM } from './components/CRM';
import { OfferLanding } from './components/OfferLanding';
import { OfferLandingEvent } from './components/OfferLandingEvent';
import { getSession, isAdmin, type AppSession } from './services/appwriteClient';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>(View.HOME);
  const [isEditMode, setIsEditMode] = useState(false);
  const [session, setSession] = useState<AppSession>(null);

  const refreshSession = async () => {
    const user = await getSession();
    setSession(user);
    // Editar es un privilegio de administración, no de cualquier sesión iniciada.
    setIsEditMode(isAdmin(user));
  };

  const canEdit = isAdmin(session);
  const toggleEditMode = () => setIsEditMode(canEdit ? !isEditMode : false);

  // Handle Authentication Session
  useEffect(() => {
    refreshSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll to top when view changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeView]);

  // Main Content Rendering Logic
  const renderContent = () => {
    if (activeView === View.ADMIN_LOGIN) {
      return <AdminLogin setView={setActiveView} onLogin={refreshSession} />;
    }

    // Common components structure for main site
    return (
      <>
        {activeView === View.HOME && (
          <>
            <Hero setView={setActiveView} />

            <div id="essence" className="bg-white py-24 w-full px-6 md:px-12 lg:px-24 flex flex-col items-center">
              <h3 className="text-3xl font-serif text-gray-800 italic mb-8 relative after:content-[''] after:block after:w-16 after:h-1 after:bg-panamaRed after:mx-auto after:mt-4">
                "Nuestra Esencia"
              </h3>
              <p className="max-w-4xl mx-auto text-gray-600 leading-relaxed text-xl text-center font-light">
                La pollera no es solo un vestido, es la identidad de un pueblo tejida a mano.
                En Tradición Panamá, honramos cada puntada y cada tembleque, asegurando que
                tu experiencia al portarla sea tan majestuosa como la historia que representa.
              </p>
            </div>

            <Services setView={setActiveView} isEditMode={isEditMode} />

            <div className="bg-panamaRed/5 py-24 w-full px-6 md:px-12 lg:px-24 text-center">
              <blockquote className="text-2xl md:text-3xl font-serif text-panamaBlue max-w-5xl mx-auto italic leading-normal">
                "Alquilé el servicio completo para mi boda y fue un sueño. El atavío fue impecable y me sentí una reina. ¡Recomendado!"
                <footer className="mt-6 text-base text-gray-600 not-italic font-sans font-bold tracking-widest uppercase">- María A., Las Tablas</footer>
              </blockquote>
            </div>
          </>
        )}

        {activeView === View.SERVICES && (
          <Services setView={setActiveView} isEditMode={isEditMode} />
        )}

        {activeView === View.CATALOG && (
          <Catalog setView={setActiveView} isEditMode={isEditMode} />
        )}

        {activeView === View.GALLERY && (
          <Gallery isEditMode={isEditMode} />
        )}

        {activeView === View.CONTACT && (
          <Contact />
        )}

        {activeView === View.AI_GENERATOR && (
          <AIGenerator />
        )}

        {activeView === View.PRIVACY && (
          <PrivacyPolicy />
        )}

        {activeView === View.TERMS && (
          <TermsOfService />
        )}

        {activeView === View.HISTORY && (
          <History isEditMode={isEditMode} />
        )}

        {activeView === View.CRM && (
          canEdit ? <CRM /> : <AdminLogin setView={setActiveView} onLogin={refreshSession} />
        )}
      </>
    );
  };

  if (activeView === View.HOME) {
    return <LandingPage setView={setActiveView} session={session} isEditMode={isEditMode} toggleEditMode={toggleEditMode} onLogout={refreshSession} />;
  }

  if (activeView === View.OFFER_LANDING) {
    return <OfferLanding setView={setActiveView} />;
  }

  if (activeView === View.OFFER_EVENT) {
    return <OfferLandingEvent setView={setActiveView} />;
  }

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-900 w-full overflow-x-hidden">
      <Navigation
        currentView={activeView}
        setView={setActiveView}
        isEditMode={isEditMode}
        toggleEditMode={toggleEditMode}
        session={session}
        onLogout={refreshSession}
      />

      <main className="flex-grow w-full">
        {renderContent()}
      </main>

      {/* Only show Footer if not in login screen */}
      {activeView !== View.ADMIN_LOGIN && activeView !== View.OFFER_LANDING && activeView !== View.OFFER_EVENT && <Footer setView={setActiveView} />}
    </div>
  );
};

export default App;