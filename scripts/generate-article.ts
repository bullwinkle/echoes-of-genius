#!/usr/bin/env npx tsx
/**
 * Echoes of Genius — Article Generator
 * Uses OpenRouter free tier for content generation
 * Uses Pollinations.ai for images (completely free, no key needed)
 * Uses Open-Meteo for climate data (free, no key needed)
 */

import { execSync } from 'child_process';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..');

// ── Topics ─────────────────────────────────────────────────────────────────
const TOPICS: Record<string, { title: string; location: [number, number]; prompt: string; imagePrompt: string }> = {
  'windcatchers-yazd': {
    title: 'The Windcatchers of Yazd',
    location: [31.89, 54.36],
    prompt: 'Persian windcatcher towers (badgir) in Yazd, Iran. Ancient passive cooling using natural ventilation, thermal chimneys, and evaporative cooling through underground cisterns.',
    imagePrompt: 'ancient persian windcatcher tower yazd iran golden sunset detailed architectural illustration warm amber tones',
  },
  'roman-hypocaust': {
    title: 'The Roman Hypocaust Underfloor Heating System',
    location: [41.9, 12.5],
    prompt: 'Roman hypocaust system — ancient underfloor heating using hollow pillars (pilae), hot air circulation, and thermal mass in Roman baths and villas.',
    imagePrompt: 'roman hypocaust underfloor heating ancient bath archaeology cross section illustration warm stone terracotta',
  },
  'earthship-passive-solar': {
    title: 'Earthship Architecture: Solar Passive Design',
    location: [36.7, -105.9],
    prompt: 'Earthship buildings by Michael Reynolds — passive solar design using thermal mass, earth-bermed walls, rammed earth tires, and south-facing glazing for year-round comfort.',
    imagePrompt: 'earthship passive solar home adobe walls south facing glass desert new mexico golden hour sustainable architecture',
  },
  'adobe-rammed-earth': {
    title: 'Adobe and Rammed Earth: Thermal Mass Architecture',
    location: [35.0, -106.6],
    prompt: 'Adobe and rammed earth construction — ancient technique using compressed earth for extreme thermal mass, keeping buildings cool in summer and warm in winter without mechanical systems.',
    imagePrompt: 'rammed earth wall architecture texture detail warm earthen tones adobe pueblo construction ancient technique modern',
  },
  'japanese-engawa': {
    title: 'The Japanese Engawa: Passive Cooling Verandah',
    location: [35.7, 139.7],
    prompt: 'Japanese engawa (veranda/transitional space) and traditional architecture passive cooling — deep overhangs, sliding screens, natural cross-ventilation, and seasonal adaptation.',
    imagePrompt: 'japanese traditional engawa veranda wooden architecture summer cooling garden zen peaceful warm light sliding screens',
  },
  'scottish-blackhouse': {
    title: 'The Scottish Blackhouse: Turf Roofs and Thermal Wisdom',
    location: [58.0, -6.5],
    prompt: 'Scottish blackhouse (taigh dubh) — traditional Hebridean dwelling with turf roof, thick stone walls, and no chimney. Extreme thermal performance in harsh Atlantic climate.',
    imagePrompt: 'scottish blackhouse hebrides turf roof stone walls misty highlands ancient vernacular architecture dramatic sky',
  },
  'nubian-vault': {
    title: 'The Nubian Vault: Building Without Wood in the Sahara',
    location: [19.5, 32.5],
    prompt: 'Nubian vault (voûte nubienne) — ancient Egyptian and Sudanese earthen arch construction technique requiring no timber formwork, perfect for hot arid climates with extreme thermal performance.',
    imagePrompt: 'nubian vault earthen architecture sahara africa adobe arched ceiling warm ochre tones desert village',
  },
  'greek-solar-orientation': {
    title: 'Ancient Greek Solar Architecture: Olynthus and Passive Design',
    location: [40.5, 23.3],
    prompt: 'Ancient Greek solar passive design — city planning at Olynthus, south-facing rooms, colonnaded porches (pastas), and deliberate solar orientation for winter warmth and summer shade.',
    imagePrompt: 'ancient greek city olynthus solar passive design colonnaded courtyard mediterranean bright sky archaeological ruins',
  },
  'byzantine-cisterns': {
    title: 'The Byzantine Cisterns of Constantinople: Underground Thermal Engineering',
    location: [41.0, 28.9],
    prompt: 'Byzantine underground cisterns of Constantinople — massive underground water storage that regulated temperature, humidity, and provided natural cooling to buildings above ground.',
    imagePrompt: 'byzantine cistern underground istanbul columns water reflection mysterious ancient atmospheric warm torch light',
  },
  'yakhchal-ice-houses': {
    title: 'Yakhchal: Ancient Persian Ice Houses in the Desert',
    location: [32.0, 52.0],
    prompt: 'Yakhchal — ancient Persian ice-making and storage structures using evaporative cooling, wind catchers, and thermal geometry to create and store ice in the middle of the desert.',
    imagePrompt: 'yakhchal ancient persian ice house dome desert iran geometric architecture warm terracotta sunset evaporative cooling',
  },
  'chinese-courtyard-houses': {
    title: 'The Chinese Siheyuan: Courtyard Microclimate Architecture',
    location: [39.9, 116.4],
    prompt: 'Chinese siheyuan courtyard houses — traditional Beijing architecture using enclosed courtyards to create favorable microclimates, regulating temperature, humidity and wind.',
    imagePrompt: 'chinese siheyuan traditional courtyard house beijing architecture garden trees warm afternoon light classical',
  },
  'mali-cliff-dwellings': {
    title: "The Dogon Cliff Dwellings of Mali: Architecture of Survival",
    location: [14.5, -3.0],
    prompt: "Dogon people cliff dwellings in Bandiagara Escarpment, Mali — ancient mud-brick architecture built into cliffs for natural cooling, defense, and protection from the Saharan climate.",
    imagePrompt: 'dogon cliff dwellings mali bandiagara escarpment mud brick ancient architecture dramatic cliff face africa',
  },
  'trulli-stone-puglia': {
    title: 'Trulli of Puglia: The Self-Cooling Stone Cones of Southern Italy',
    location: [40.7, 17.4],
    prompt: "Trulli — traditional dry-stone huts of Puglia, Italy, with conical limestone roofs that create natural cooling through thermal chimney effect and massive stone thermal mass.",
    imagePrompt: 'trulli alberobello puglia italy white stone conical roof traditional architecture summer afternoon mediterranean',
  },
  'maltese-passive-cooling': {
    title: 'Traditional Maltese Architecture: Limestone and Passive Cooling',
    location: [35.9, 14.4],
    prompt: 'Traditional Maltese limestone architecture — Globigerina limestone buildings with thick walls, courtyard gardens (bieb), deep-set windows, and traditional cooling strategies for Mediterranean climate.',
    imagePrompt: 'maltese limestone architecture traditional buildings valletta mediterranean warm golden stone deep shadow passive cooling',
  },
  'tadelakt-moroccan': {
    title: 'Tadelakt and the Riads of Morocco: Thermal Beauty',
    location: [31.6, -7.9],
    prompt: 'Moroccan riad architecture with tadelakt lime plaster, central courtyards with fountains, thick walls and selective openings — creating a cool urban oasis in desert heat.',
    imagePrompt: 'moroccan riad courtyard fountain tadelakt plaster tiles cool shaded interior warm afternoon light architecture',
  },
};

// ── Helpers ─────────────────────────────────────────────────────────────────
const USED_TOPICS_FILE = join(ROOT, 'scripts', 'used-topics.json');

function getUsedTopics(): string[] {
  if (!existsSync(USED_TOPICS_FILE)) return [];
  return JSON.parse(readFileSync(USED_TOPICS_FILE, 'utf-8'));
}

function markTopicUsed(slug: string) {
  const used = getUsedTopics();
  used.push(slug);
  writeFileSync(USED_TOPICS_FILE, JSON.stringify(used, null, 2));
}

function pickTopic(): [string, typeof TOPICS[string]] {
  const used = getUsedTopics();
  const available = Object.entries(TOPICS).filter(([slug]) => !used.includes(slug));
  if (available.length === 0) {
    console.log('All topics used — resetting cycle');
    writeFileSync(USED_TOPICS_FILE, '[]');
    return Object.entries(TOPICS)[0];
  }
  return available[0];
}

async function fetchClimateContext(lat: number, lon: number): Promise<string> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;
    const res = await fetch(url);
    const data = await res.json() as any;
    const temp = data.current?.temperature_2m;
    const humidity = data.current?.relative_humidity_2m;
    const wind = data.current?.wind_speed_10m;
    const maxTemp = data.daily?.temperature_2m_max?.[0];
    const minTemp = data.daily?.temperature_2m_min?.[0];
    return `Current climate at the site (${lat}°N, ${lon}°E): ${temp}°C, humidity ${humidity}%, wind ${wind} km/h. Today's range: ${minTemp}°C - ${maxTemp}°C.`;
  } catch (e) {
    return 'Climate data unavailable for this location.';
  }
}

async function generateArticle(topicSlug: string, topic: typeof TOPICS[string], climateContext: string): Promise<string> {
  const ghToken = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || process.env.GITHUB_MCP_TOKEN;
  const openrouterKey = process.env.OPENROUTER_API_KEY;

  const systemPrompt = `You are an expert architectural historian and sustainability researcher writing for a sophisticated publication called "Echoes of Genius." Your writing is authoritative, precise, and genuinely insightful — never generic. You include real measurements, temperatures, historical facts, and specific examples. Write in a voice that is scholarly but accessible, like a feature in Cabinet Magazine or Scientific American.`;

  const userPrompt = `Write a rich, detailed article about: ${topic.prompt}

Current climate context: ${climateContext}

Structure the article exactly as follows with these markdown headings:

## Introduction
(3-4 paragraphs. Hook the reader with a striking fact or scenario. Explain what the technique is and why it matters now.)

## The Ancient Mechanic
(4-5 paragraphs. Explain exactly HOW it works — the physics, the engineering principles, the construction details. Be specific: temperatures, materials, dimensions where known.)

## By the Numbers
(Use a combination of prose and bullet points. Include REAL statistics: temperature differentials achieved, age of the technique, energy savings compared to modern equivalents, scale of historical use.)

## Modern Relevance
(3-4 paragraphs. What contemporary architects and builders are doing with this technique. Include 2-3 specific real projects.)

## Where to See It Today
(List 4-5 specific real places in the world where you can see examples of this technique, with brief descriptions of each.)

## The Lesson for Tomorrow
(2-3 paragraphs closing. Connect the ancient wisdom to the climate challenges of 2024-2030. What would it mean if we applied this at scale?)

IMPORTANT: 
- Include specific numbers everywhere (temperatures in °C, energy percentages, historical dates)
- Do NOT include the article title at the top — that will be added separately
- Do NOT use generic AI-style phrases like "In today's world" or "In conclusion"
- Total length: 1200-1600 words
- Format: clean markdown`;

  // Try GitHub Models first (free, high quality)
  if (ghToken) {
    try {
      console.log('   Using GitHub Models (openai/gpt-4.1)...');
      // Use the GitHub Models API directly
      const res = await fetch('https://models.inference.ai.azure.com/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${ghToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'openai/gpt-4.1',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          max_tokens: 2500,
          temperature: 0.7,
        }),
      });
      if (res.ok) {
        const data = await res.json() as any;
        const content = data.choices[0].message.content;
        if (content && content.length > 500) return content;
      }
      console.log('   gpt-4.1 failed, trying gpt-4o...');
      const res2 = await fetch('https://models.inference.ai.azure.com/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${ghToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'openai/gpt-4o',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          max_tokens: 2500,
          temperature: 0.7,
        }),
      });
      if (res2.ok) {
        const data = await res2.json() as any;
        const content = data.choices[0].message.content;
        if (content && content.length > 500) return content;
      }
    } catch (e) {
      console.log('   GitHub Models failed, falling back to OpenRouter...');
    }
  }

  // Fallback: OpenRouter
  if (!openrouterKey) throw new Error('No API key available. Set OPENROUTER_API_KEY or GH_TOKEN.');
  console.log('   Using OpenRouter fallback...');

  const freeModels = [
    'google/gemma-4-31b-it:free',
    'nvidia/nemotron-3-super-120b-a12b:free',
    'openai/gpt-oss-120b:free',
    'qwen/qwen3-coder:free',
  ];

  for (const model of freeModels) {
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openrouterKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://echoes-of-genius.on.bullwinkle.space',
          'X-Title': 'Echoes of Genius',
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          max_tokens: 2500,
          temperature: 0.7,
        }),
      });
      if (res.ok) {
        const data = await res.json() as any;
        const content = data.choices[0].message.content;
        if (content && content.length > 500) {
          console.log(`   Used model: ${model}`);
          return content;
        }
      }
    } catch (e) {
      // try next
    }
  }

  throw new Error('All models failed. Check API keys and rate limits.');
}

function buildPollinationsUrl(imagePrompt: string): string {
  const encoded = encodeURIComponent(imagePrompt + ' photorealistic high quality');
  return `https://image.pollinations.ai/prompt/${encoded}?width=1200&height=630&nologo=true`;
}

function buildDescription(content: string): string {
  // Extract first real sentence from Introduction
  const introMatch = content.match(/## Introduction\s*\n+([\s\S]*?)(\n##|$)/);
  if (introMatch) {
    const intro = introMatch[1].replace(/\n/g, ' ').trim();
    const firstSentence = intro.match(/[^.!?]+[.!?]/)?.[0] || '';
    if (firstSentence.length > 50) return firstSentence.trim().slice(0, 200);
  }
  return content.slice(0, 200).replace(/\n/g, ' ').trim();
}

// ── Main ────────────────────────────────────────────────────────────────────
async function main() {
  console.log('🏛️  Echoes of Genius — Article Generator');
  console.log('');

  const [topicSlug, topic] = pickTopic();
  console.log(`📚 Topic: ${topic.title} (${topicSlug})`);

  // Fetch climate context
  console.log('🌤️  Fetching climate data...');
  const climateContext = await fetchClimateContext(topic.location[0], topic.location[1]);
  console.log(`   ${climateContext}`);

  // Generate content
  console.log('✍️  Generating article via OpenRouter...');
  const content = await generateArticle(topicSlug, topic, climateContext);
  console.log(`   Generated ${content.length} characters`);

  // Build image URL
  const coverImage = buildPollinationsUrl(topic.imagePrompt);
  console.log(`🖼️  Cover image: ${coverImage.slice(0, 80)}...`);

  // Build description
  const description = buildDescription(content);

  // Build frontmatter
  const date = new Date().toISOString().split('T')[0];
  const tags = topicSlug.split('-').slice(0, 3).concat(['ancient architecture', 'passive design']);
  const frontmatter = `---
title: "${topic.title.replace(/"/g, '\\"')}"
description: "${description.replace(/"/g, '\\"').slice(0, 190)}"
date: "${date}"
coverImage: "${coverImage}"
topic: "${topicSlug}"
tags: [${tags.map(t => `"${t}"`).join(', ')}]
---

`;

  // Write article
  const outPath = join(ROOT, 'src', 'content', 'articles', `${topicSlug}.md`);
  writeFileSync(outPath, frontmatter + content);
  console.log(`💾 Saved: src/content/articles/${topicSlug}.md`);

  // Mark as used
  markTopicUsed(topicSlug);
  console.log('✅ Done!');
  console.log('');
  console.log('Next: npm run build  or  npm run dev');
}

main().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
