'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useBoardStore } from '@/store/useBoardStore';
import { ArrowUpRight, X } from 'lucide-react';

const ChessScene = dynamic(() => import('@/components/ChessScene'), { ssr: false });

export default function Home() {
  const { selectedProject, selectProject, setProjects, totalContributions } = useBoardStore();

  useEffect(() => {
    fetch('/api/github')
      .then((res) => res.json())
      .then((data) => {
        if (data?.projects?.length) {
          setProjects(data.projects, data.totalContributions ?? null);
        }
      })
      .catch(() => {});
  }, [setProjects]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#050505] text-zinc-100 font-mono">
      <header className="pointer-events-none absolute top-0 left-0 z-10 flex w-full items-start justify-between p-6 md:p-10">
        <div>
          <p className="text-xs tracking-[0.3em] text-sky-400">GITHUB.COM/HARSHGAMBIT</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tighter md:text-4xl">
            HARSHVARDHAN VERMA
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            FULL-STACK ENGINEER // UI ARCHITECT // FIDE 537048953
            {totalContributions !== null && ` // ${totalContributions} CONTRIBUTIONS`}
          </p>
        </div>

        <div className="pointer-events-auto flex gap-4 text-xs">
          <a
            href="https://github.com/harshgambit"
            target="_blank"
            rel="noreferrer"
            className="border border-zinc-800 bg-zinc-950/80 px-4 py-2 backdrop-blur transition hover:border-sky-400 hover:text-sky-400"
          >
            GITHUB ↗
          </a>
        </div>
      </header>

      <ChessScene />

      {!selectedProject && (
        <div className="pointer-events-none absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-center">
          <p className="text-[11px] tracking-[0.25em] text-zinc-500 uppercase">
            Select a piece on the board to inspect architecture
          </p>
        </div>
      )}

      {selectedProject && (
        <aside className="absolute right-6 bottom-6 left-6 z-20 border border-zinc-800 bg-zinc-950/90 p-6 backdrop-blur-md md:left-auto md:w-96">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <span className="text-xs tracking-widest text-sky-400">
              SQUARE [{selectedProject.square.toUpperCase()}]
            </span>
            <button
              onClick={() => selectProject(null)}
              className="text-zinc-400 hover:text-white"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <h2 className="mt-4 text-xl font-bold tracking-tight">{selectedProject.title}</h2>
          <p className="mt-2 text-xs leading-relaxed text-zinc-400">{selectedProject.tagline}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {selectedProject.tech.map((item) => (
              <span
                key={item}
                className="border border-zinc-800 bg-zinc-900 px-2 py-1 text-[10px] text-zinc-300"
              >
                {item}
              </span>
            ))}
          </div>

          <a
            href={selectedProject.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-6 flex w-full items-center justify-center gap-2 bg-zinc-100 py-2.5 text-xs font-bold text-black transition hover:bg-sky-400"
          >
            INSPECT REPOSITORY <ArrowUpRight className="h-4 w-4" />
          </a>
        </aside>
      )}
    </main>
  );
}
