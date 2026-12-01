import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import FluidCursor from '../components/FluidCursor';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <div className="font-sans min-h-screen bg-black text-white antialiased selection:bg-[#0099FF]/30 selection:text-white">
      <Head>
        <title>CertiVerse - Professional Certificate Platform</title>
        <meta name="theme-color" content="#000000" />
      </Head>
      <FluidCursor />
      <Component {...pageProps} />
    </div>
  );
}
