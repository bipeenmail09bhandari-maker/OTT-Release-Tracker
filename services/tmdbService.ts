
import { OTTRelease } from "../types";

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
// Note: We assume the key is available in the environment.
const API_KEY = process.env.TMDB_API_KEY; 

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function fetchTmdbBasic(tmdbId: number, mediaType: 'movie' | 'tv') {
    if (!API_KEY) return {};
    try {
        const response = await fetch(`${TMDB_BASE_URL}/${mediaType}/${tmdbId}?api_key=${API_KEY}`);
        if (!response.ok) return {};
        const info = await response.json();
        
        return {
            tmdbId: tmdbId,
            tmdbTitle: info.title || info.name,
            tmdbRating: info.vote_average,
            tmdbPopularity: info.popularity,
            tmdbReleaseDate: info.release_date || info.first_air_date,
            tmdbRuntime: info.runtime || (info.episode_run_time && info.episode_run_time[0])
        };
    } catch (e) {
        console.warn(`TMDB basic fetch error for ${mediaType} ${tmdbId}`, e);
        return {};
    }
}

async function fetchTmdbCredits(tmdbId: number, mediaType: 'movie' | 'tv', topNCast = 10) {
    if (!API_KEY) return { topCast: '', directors: '', writers: '' };
    try {
        const response = await fetch(`${TMDB_BASE_URL}/${mediaType}/${tmdbId}/credits?api_key=${API_KEY}`);
        if (!response.ok) return { topCast: '', directors: '', writers: '' };
        const credits = await response.json();

        const cast = (credits.cast || []).slice(0, topNCast);
        const topCast = cast.map((c: any) => c.name).filter(Boolean).join(", ");

        const crew = credits.crew || [];
        const directors = Array.from(new Set(
            crew.filter((c: any) => c.job?.toLowerCase() === 'director').map((c: any) => c.name)
        )).sort().join(", ");

        const writers = Array.from(new Set(
            crew.filter((c: any) => ['writer', 'screenplay', 'story'].includes(c.job?.toLowerCase())).map((c: any) => c.name)
        )).sort().join(", ");

        return {
            topCast,
            directors,
            writers
        };

    } catch (e) {
        console.warn(`TMDB credits fetch error for ${mediaType} ${tmdbId}`, e);
        return { topCast: '', directors: '', writers: '' };
    }
}

export async function enrichReleasesWithTMDB(releases: OTTRelease[]): Promise<OTTRelease[]> {
    if (!API_KEY) {
        console.warn("TMDB_API_KEY not found in environment. Skipping enrichment.");
        return releases;
    }

    const enriched: OTTRelease[] = [];

    for (const r of releases) {
        let updated = { ...r };
        let tmdbId = r.tmdbId;
        // Fix: Use 'Film' and 'Short Film' from OTTRelease category type instead of invalid 'Movie'
        let mediaType: 'movie' | 'tv' = (r.category === 'Film' || r.category === 'Short Film') ? 'movie' : 'tv';

        // 1. Search if no ID
        if (!tmdbId) {
            try {
                const query = encodeURIComponent(r.title);
                const searchRes = await fetch(`${TMDB_BASE_URL}/search/multi?api_key=${API_KEY}&query=${query}`);
                if (searchRes.ok) {
                    const data = await searchRes.json();
                    if (data.results && data.results.length > 0) {
                        const top = data.results[0];
                        tmdbId = top.id;
                        mediaType = top.media_type === 'movie' ? 'movie' : 'tv';
                    }
                }
            } catch (e) {
                console.debug(`TMDB search error for ${r.title}`, e);
            }
        }

        // 2. Fetch Details if ID found
        if (tmdbId) {
            // @ts-ignore
            const basic = await fetchTmdbBasic(tmdbId, mediaType);
            // @ts-ignore
            const credits = await fetchTmdbCredits(tmdbId, mediaType);
            
            updated = { ...updated, ...basic, ...credits };
        } else {
             updated = { ...updated, tmdbId: '', tmdbRating: undefined, tmdbPopularity: undefined, topCast: '', directors: '', writers: '' };
        }

        enriched.push(updated);
        await sleep(250); // Throttle 0.25s to avoid rate limits
    }

    return enriched;
}
