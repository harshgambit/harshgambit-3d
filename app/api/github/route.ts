import { NextResponse } from 'next/server';
import { PROJECTS, ProjectNode } from '@/store/useBoardStore';

const BOARD_SLOTS: Array<{
  square: string;
  pieceType: ProjectNode['pieceType'];
  position: [number, number, number];
}> = [
  { square: 'e1', pieceType: 'king', position: [0.5, 0, 3.5] },
  { square: 'd4', pieceType: 'knight', position: [-0.5, 0, 0.5] },
  { square: 'f3', pieceType: 'bishop', position: [1.5, 0, 1.5] },
  { square: 'c5', pieceType: 'rook', position: [-1.5, 0, -0.5] },
  { square: 'd1', pieceType: 'queen', position: [-0.5, 0, 3.5] },
  { square: 'e5', pieceType: 'knight', position: [0.5, 0, -0.5] },
];

export async function GET() {
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    return NextResponse.json({ projects: PROJECTS, source: 'fallback' });
  }

  const query = `
    query {
      user(login: "harshgambit") {
        contributionsCollection {
          contributionCalendar {
            totalContributions
          }
        }
        pinnedItems(first: 6, types: REPOSITORY) {
          nodes {
            ... on Repository {
              id
              name
              description
              url
              stargazerCount
              primaryLanguage {
                name
              }
              repositoryTopics(first: 4) {
                nodes {
                  topic {
                    name
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  try {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
      next: { revalidate: 3600 },
    });

    const json = await res.json();
    const user = json?.data?.user;
    const pinned = user?.pinnedItems?.nodes || [];

    if (!pinned.length) {
      return NextResponse.json({ projects: PROJECTS, source: 'fallback' });
    }

    const mappedProjects: ProjectNode[] = pinned.map((repo: any, idx: number) => {
      const slot = BOARD_SLOTS[idx % BOARD_SLOTS.length];
      const topics = repo.repositoryTopics?.nodes?.map((t: any) => t.topic.name) || [];
      const lang = repo.primaryLanguage?.name ? [repo.primaryLanguage.name] : [];

      return {
        id: repo.id,
        square: slot.square,
        pieceType: slot.pieceType,
        position: slot.position,
        title: repo.name.toUpperCase(),
        tagline: repo.description || `★ ${repo.stargazerCount} // Open-source architecture on GitHub.`,
        tech: [...lang, ...topics].slice(0, 4),
        repoUrl: repo.url,
      };
    });

    return NextResponse.json({
      projects: mappedProjects,
      totalContributions: user.contributionsCollection.contributionCalendar.totalContributions,
      source: 'github-live',
    });
  } catch {
    return NextResponse.json({ projects: PROJECTS, source: 'fallback' });
  }
}
