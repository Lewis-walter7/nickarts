// Lays the Works page out the way the design does: standard pieces share a
// 3-column grid, and a wide piece (twice as wide as it is tall, or more) breaks
// out into a full-width section of its own.

export interface Sized {
    widthCm: number | null;
    heightCm: number | null;
}

export type FeedSection<T> = { kind: 'grid'; works: T[] } | { kind: 'wide'; work: T };

export function isWide(work: Sized): boolean {
    return !!work.widthCm && !!work.heightCm && work.widthCm / work.heightCm >= 2;
}

export function buildFeed<T extends Sized>(works: T[]): FeedSection<T>[] {
    const sections: FeedSection<T>[] = [];
    let grid: T[] = [];

    for (const work of works) {
        if (isWide(work)) {
            if (grid.length) sections.push({ kind: 'grid', works: grid });
            grid = [];
            sections.push({ kind: 'wide', work });
        } else {
            grid.push(work);
        }
    }
    if (grid.length) sections.push({ kind: 'grid', works: grid });

    return sections;
}
