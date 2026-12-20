import React from 'react';
import type { Metadata } from 'next';
import { myData } from '@/constants/my-data';
import { HeaderAbout, MainAbout } from '@/components/about/AboutPage';

export const metadata: Metadata = {
  title: `Portfolio - ${myData.brand_name}`,
  description: 'Personal portfolio and documentation site',
};

/** Trang /about giữ nguyên giao diện cũ (không navbar/footer của site). */
export default function AboutMe() {
  return (
    <>
      <HeaderAbout />
      <MainAbout />
    </>
  );
}
