import '../styles/globals.css'
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [{ href: '/', label: 'Today' }, { href: '/patients', label: 'Patients' }, { href: '/patients/new', label: 'Add patient' }];
  return <div className="min-h-screen bg-[#f7f9f8] text-slate-800 font-sans flex flex-col">
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-[76px] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 shrink-0" onClick={() => setMenuOpen(false)}>
          <span className="w-10 h-10 rounded-xl bg-teal-700 text-white grid place-items-center shadow-sm shadow-teal-700/20"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 4v16M4 12h16"/></svg></span>
          <span className="leading-tight"><strong className="block text-[15px] tracking-tight text-slate-900">Family Clinic</strong><span className="block text-xs text-slate-500 font-medium">Front Desk</span></span>
        </Link>
        <nav className="hidden sm:flex items-center gap-1" aria-label="Main navigation">{links.map(link => <Link key={link.href} href={link.href} className={`px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${router.pathname === link.href ? 'bg-teal-50 text-teal-800' : 'text-slate-500 hover:text-teal-800 hover:bg-slate-50'}`}>{link.label}</Link>)}</nav>
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 bg-slate-50 border border-slate-100 px-3 py-2 rounded-full"><span className="w-2 h-2 rounded-full bg-emerald-500"/>Front desk workspace</div>
        <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu" className="sm:hidden min-w-11 min-h-11 grid place-items-center rounded-xl border border-slate-200 text-slate-700"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={menuOpen ? 'M5 5l14 14M19 5L5 19' : 'M4 7h16M4 12h16M4 17h16'}/></svg></button>
      </div>
      {menuOpen && <nav className="sm:hidden border-t border-slate-100 px-5 pb-4 pt-2 bg-white flex flex-col" aria-label="Mobile navigation">{links.map(link => <Link onClick={() => setMenuOpen(false)} key={link.href} href={link.href} className="min-h-11 flex items-center font-semibold text-sm text-slate-700 rounded-lg px-3 hover:bg-teal-50">{link.label}</Link>)}</nav>}
    </header>
    <main className="flex-1"><Component {...pageProps}/></main>
    <footer className="border-t border-slate-200 bg-white mt-16"><div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500"><span className="font-semibold text-slate-700">Family Clinic Front Desk</span><span>A clear view of every visit, all in one place.</span><span>For front desk use only</span></div></footer>
    <div style={{position:'fixed',bottom:16,right:16,zIndex:99999,fontFamily:'system-ui,sans-serif'}}><a href="https://www.devflowhub.com?ref=badge" target="_blank" rel="noopener noreferrer" style={{display:'inline-flex',alignItems:'center',gap:6,padding:'6px 14px',background:'rgba(0,0,0,0.85)',border:'1px solid rgba(255,255,255,0.15)',borderRadius:999,color:'#fff',textDecoration:'none',fontSize:12,fontWeight:500,backdropFilter:'blur(8px)',boxShadow:'0 4px 12px rgba(0,0,0,0.3)'}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{color:'#22d3ee'}}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg><span>Built with <strong style={{color:'#22d3ee'}}>DevFlowHub AI</strong></span></a></div>
  </div>;
}
