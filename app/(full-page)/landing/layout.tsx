'use client';

import Footer from './components/footer';
import TopBar from './components/topbar';
import Menu from './components/menu';
import ChatWidget from './components/ChatWidget';
import { Toaster } from 'react-hot-toast';

import React, { useContext, useRef } from 'react';
import Script from 'next/script'; // 👈 THÊM

import { LayoutContext } from '../../../layout/context/layoutcontext';

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  const { layoutConfig } = useContext(LayoutContext);
  const menuRef = useRef<HTMLElement | null>(null);

  return (
    <div className="surface-0">
      <div id="home" className="landing-wrapper overflow-hidden w-full">


        <Toaster position="top-right" />

        <TopBar />
        <Menu />

        <ChatWidget />

        <div id="features" className="py-2 px-0">
          <div className="grid justify-content-center"></div>
          {children}
        </div>

        <Footer />
      </div>
    </div>
  );
}