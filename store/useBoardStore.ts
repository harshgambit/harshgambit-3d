import { create } from 'zustand';

export interface ProjectNode {
  id: string;
  square: string;
  pieceType: 'king' | 'queen' | 'rook' | 'knight' | 'bishop';
  position: [number, number, number];
  title: string;
  tagline: string;
  tech: string[];
  repoUrl: string;
}

interface BoardState {
  projects: ProjectNode[];
  totalContributions: number | null;
  selectedProject: ProjectNode | null;
  cameraTarget: [number, number, number];
  setProjects: (projects: ProjectNode[], totalContributions?: number | null) => void;
  selectProject: (project: ProjectNode | null) => void;
}

export const PROJECTS: ProjectNode[] = [
  {
    id: 'harshgambit-core',
    square: 'e1',
    pieceType: 'king',
    position: [0.5, 0, 3.5],
    title: 'HARSHGAMBIT // ENGINE',
    tagline: 'Full-stack architecture, algorithmic systems & Swiss-modernist interfaces.',
    tech: ['Next.js', 'TypeScript', 'Python', 'C++'],
    repoUrl: 'https://github.com/harshgambit',
  },
  {
    id: 'ascii-shaders',
    square: 'd4',
    pieceType: 'knight',
    position: [-0.5, 0, 0.5],
    title: 'BRAILLE 3D RENDERER',
    tagline: 'Terminal-based 2x4 Unicode wireframe & black hole shaders in Python.',
    tech: ['Python', 'NumPy', 'Tkinter'],
    repoUrl: 'https://github.com/harshgambit',
  },
  {
    id: 'nadighar',
    square: 'f3',
    pieceType: 'bishop',
    position: [1.5, 0, 1.5],
    title: 'NADIGHAR EXPEDITIONS',
    tagline: 'Editorial dark-mode travel experience for Madhya Pradesh.',
    tech: ['React', 'Tailwind', 'UI/UX'],
    repoUrl: 'https://github.com/harshgambit',
  },
  {
    id: 'binary-battalion',
    square: 'c5',
    pieceType: 'rook',
    position: [-1.5, 0, -0.5],
    title: 'BINARY BATTALION',
    tagline: 'Swiss-modernist tech firm design system and grid architecture.',
    tech: ['Next.js', 'Grid Systems', 'Design'],
    repoUrl: 'https://github.com/harshgambit',
  },
];

export const useBoardStore = create<BoardState>((set) => ({
  projects: PROJECTS,
  totalContributions: null,
  selectedProject: null,
  cameraTarget: [0, 0, 0],
  setProjects: (projects, totalContributions = null) =>
    set({ projects, totalContributions }),
  selectProject: (project) =>
    set({
      selectedProject: project,
      cameraTarget: project ? project.position : [0, 0, 0],
    }),
}));
