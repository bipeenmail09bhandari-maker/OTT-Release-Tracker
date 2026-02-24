
import { GoogleGenAI } from "@google/genai";
import { OTTRelease, ViewMode, SocialPrediction, SearchTrend } from "../types";

const formatDate = (date: Date) => {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const getDateRangeLabel = (date: Date, mode: ViewMode) => {
    const d = new Date(date);
    if (mode === 'prediction') {
        return "Blockbuster Predictions & Market Intelligence";
    } else if (mode === 'upcoming') {
        return "Upcoming Releases (Next 30 Days)";
    } else if (mode === 'week') {
        const first = d.getDate() - d.getDay(); 
        const last = first + 6; 
        const firstday = new Date(d.setDate(first));
        const lastday = new Date(d.setDate(last));
        return `${formatDate(firstday)} to ${formatDate(lastday)}`;
    } else if (mode === 'month') {
        return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    } else {
        return d.getFullYear().toString();
    }
};

export const fetchOTTReleasesFromAI = async (currentDate: Date, mode: ViewMode): Promise<{ releases: OTTRelease[], sources: {title: string, uri: string}[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const periodLabel = getDateRangeLabel(currentDate, mode);
  
  const prompt = `
    Act as an OTT analyst. Find releases for ${periodLabel}.
    STRICTLY include data from: JioHotstar, Sony LIV, ZEE5, Aha, Amazon MX Player, Netflix.
    
    For each title:
    1. Find the official IMDb URL.
    2. Search for YouTube trailer metrics (Views/Trending).
    3. Return valid JSON: { id, platform, title, imdbUrl, genre, releaseDate, description, ... }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    let jsonString = response.text || "[]";
    if (jsonString.includes('```')) {
      jsonString = jsonString.split('```')[1].replace(/^json/, '').trim();
    }
    const releases: OTTRelease[] = JSON.parse(jsonString);
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
        title: chunk.web?.title || "Source",
        uri: chunk.web?.uri || "#"
    })).filter((s: any) => s.uri !== "#") || [];

    return { releases, sources };
  } catch (error) {
    console.error(error);
    return { releases: [], sources: [] };
  }
};

export const fetchUnifiedPredictions = async (): Promise<{ predictions: SocialPrediction[], trends: SearchTrend[], sources: {title: string, uri: string}[] }> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
      Act as a Master Market Analyst. Perform a social audit of upcoming OTT content.
      
      ALGORITHM RULES (Weighted Scoring):
      Calculate 'popularityScore' (0-100) based on:
      1. Trailer Views Growth (30% weight)
      2. Comment Sentiment Analysis (20% weight)
      3. Social Media Mention Increase (30% weight)
      4. Search Trend Volume (20% weight)
      
      MANDATORY REQUIREMENTS:
      1. Provide a COMPREHENSIVE and DETAILED predictionReasoning (full, unabridged analysis).
      2. Categorize 'sentiment' strictly as one of: "Positive", "Neutral", or "Negative".
      3. Identify the EXACT 'releaseDate'.
      4. Find a valid 'imageUrl' (official poster or high-quality thumbnail).
      5. Fill the 'metrics' object with estimated/simulated data based on search trends.
      
      Platforms: JioHotstar, Sony LIV, ZEE5, Aha, Amazon MX Player, Netflix, Disney+.

      Return JSON:
      {
        "predictions": [{
          "id": "string",
          "title": "string",
          "platform": "string",
          "imdbUrl": "string",
          "releaseDate": "string",
          "imageUrl": "string",
          "popularityScore": 0-100,
          "hitProbability": "Blockbuster"|"High"|"Medium"|"Low",
          "sentiment": "Positive"|"Neutral"|"Negative",
          "metrics": {
             "trailerViewsGrowth": "string (e.g. +15%)",
             "commentSentimentScore": 0-100,
             "socialMentionsIncrease": "string (e.g. +40%)",
             "searchTrendVolume": "Explosive"|"High"|"Moderate"|"Low"
          },
          "buzzFactors": ["factor1", "factor2"],
          "predictionReasoning": "Extremely detailed full analysis paragraph...",
          "instagramData": { "hashtag": "string", "reelsEngagement": "Viral"|"High"|"Moderate", "followersGained": "string" },
          "youtubeData": { "views": "string", "likesCount": "string", "viralStatus": "Trending" }
        }],
        "trends": []
      }
    `;
  
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });
  
      let jsonString = response.text || "{}";
      if (jsonString.includes('```')) {
        jsonString = jsonString.split('```')[1].replace(/^json/, '').trim();
      }
      const result = JSON.parse(jsonString);
      const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
          title: chunk.web?.title || "Source",
          uri: chunk.web?.uri || "#"
      })) || [];
  
      return { 
          predictions: result.predictions || [], 
          trends: result.trends || [],
          sources 
      };
    } catch (error) {
      console.error(error);
      return { predictions: [], trends: [], sources: [] };
    }
};

export const analyzeSpecificContent = async (query: string): Promise<SocialPrediction> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // 1. Fetch Metadata and Market analysis
    const metaPrompt = `
      DEEP MARKET SCAN for: "${query}".
      
      ALGORITHM INSTRUCTIONS:
      Calculate 'popularityScore' (0-100) dynamically using:
      - Trailer Momentum (30%)
      - Comment Sentiment (20%)
      - Social Buzz (30%)
      - Search Volume (20%)
      
      REQUIREMENTS:
      1. Fetch YouTube v3 stats.
      2. Fetch Instagram Graph engagement.
      3. Find official IMDb link.
      4. Find the EXACT releaseDate.
      5. Populate 'metrics' object based on analysis.
      6. Provide a deep predictionReasoning.
      
      Return JSON: { 
        id, title, platform, imdbUrl, releaseDate, 
        popularityScore, hitProbability, sentiment, buzzFactors, predictionReasoning, 
        metrics: {
             trailerViewsGrowth,
             commentSentimentScore,
             socialMentionsIncrease,
             searchTrendVolume
        },
        instagramData, youtubeData 
      }
    `;

    const metaResponse = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: metaPrompt,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });

    let jsonString = (metaResponse.text || "").trim();
    if (jsonString.includes('```')) {
      jsonString = jsonString.split('```')[1].replace(/^json/, '').trim();
    }
    const result: SocialPrediction = JSON.parse(jsonString);

    // 2. Generate an AI-powered cinematic poster for the search result
    try {
        const imageResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { 
                parts: [{ 
                    text: `A professional, high-quality, cinematic movie poster for the OTT ${result.platform} content titled "${result.title}". The poster should feature stunning lighting, modern streaming service aesthetics, and visually represent its core theme. No text other than the title. 4k resolution.` 
                }] 
            },
        });

        for (const part of imageResponse.candidates[0].content.parts) {
            if (part.inlineData) {
                result.imageUrl = `data:image/png;base64,${part.inlineData.data}`;
                break;
            }
        }
    } catch (imgError) {
        console.warn("AI Image generation failed, falling back to placeholder", imgError);
    }

    return result;
};
