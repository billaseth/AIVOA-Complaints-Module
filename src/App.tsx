import React from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import { Header } from './components/Header';
import { ComplaintForm } from './components/Form/ComplaintForm';
import { CopilotAssistant } from './components/Copilot/CopilotAssistant';

export default function App() {
  return (
    <Provider store={store}>
      <div className="flex flex-col h-screen overflow-hidden bg-slate-100 font-sans antialiased text-slate-900">
        
        {/* Global System Header Bar */}
        <Header />

        {/* Main Two-Column Screen Layout */}
        {/* Left Screen: Customer Complaint Form | Right Screen: AI Copilot Assistant */}
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          
          {/* Left Column: Form (7 cols on large screens) */}
          <section className="lg:col-span-7 h-full overflow-hidden">
            <ComplaintForm />
          </section>

          {/* Right Column: AI Copilot Assistant (5 cols on large screens) */}
          <section className="lg:col-span-5 h-full overflow-hidden">
            <CopilotAssistant />
          </section>

        </main>
      </div>
    </Provider>
  );
}
