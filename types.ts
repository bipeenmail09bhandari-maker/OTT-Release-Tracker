
export interface OTTRelease {
  id: string;
  week: string; 
  platform: string;
  category: 'Film' | 'TV Show' | 'Documentary' | 'Reality' | 'Stand-up Comedy' | 'Short Film';
  dataType: 'Original' | 'Acquired' | 'Live';
  accessType: 'Paid' | 'Free';
  contentType: string;
  title: string;
  episodes: number | null;
  duration: string;
  totalDuration: string;
  marketTarget: string;
  genre: string;
  language: string;
  releaseDate: string;
  description?: string;
  rating?: string;
  imdbUrl?: string;

  // TMDB Enriched Fields
  tmdbId?: number | string;
  tmdbRating?: number;
  tmdbPopularity?: number;
  topCast?: string;
  directors?: string;
  writers?: string;
}

export interface SocialPrediction {
  id: string;
  title: string;
  platform: string;
  popularityScore: number; // 0-100, Calculated via weighted algorithm
  hitProbability: 'Low' | 'Medium' | 'High' | 'Blockbuster';
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  buzzFactors: string[]; 
  predictionReasoning: string; 
  imdbUrl?: string;
  releaseDate?: string;
  imageUrl?: string;
  
  // New Weighted Algorithm Metrics
  metrics: {
      trailerViewsGrowth: string; // e.g. "+15% (Week)"
      commentSentimentScore: number; // 0-100
      socialMentionsIncrease: string; // e.g. "+40%"
      searchTrendVolume: 'Explosive' | 'High' | 'Moderate' | 'Low';
  };
  
  // Instagram Analysis (Simulated via Search Grounding)
  instagramData?: {
      hashtag: string;
      reelsEngagement: 'Viral' | 'High' | 'Moderate' | 'Low';
      followersGained?: string;
  };

  // YouTube Analysis (Simulated via Search Grounding)
  youtubeData?: {
      videoType: 'Trailer' | 'Teaser' | 'Fan Edit' | 'Shorts';
      views: string; 
      likesCount?: string;
      viralStatus: 'Trending #1' | 'High' | 'Moderate';
  };
}

export interface SearchTrend {
  query: string;
  volume: string; 
  relatedContent: string;
  trendReason: string;
}

export interface FetchState {
  loading: boolean;
  enriching: boolean; 
  error: string | null;
  data: OTTRelease[];
  predictions: SocialPrediction[]; 
  searchTrends: SearchTrend[]; 
  sources: Array<{ title: string; uri: string }>;
}

export interface FilterState {
  platform: string;
  category: string;
  language: string;
}

export type ViewMode = 'week' | 'month' | 'year' | 'upcoming' | 'prediction';
