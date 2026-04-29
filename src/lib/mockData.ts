export type Citation = {
  id: string;
  title: string;
  source: string;
  excerpt: string;
  url?: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  image?: string;
  citations?: Citation[];
  timestamp: number;
};

export type ChatThread = {
  id: string;
  title: string;
  preview: string;
  updatedAt: number;
  messages: ChatMessage[];
};

export const sampleCitations: Citation[] = [
  {
    id: "c1",
    title: "Cercospora Leaf Spot — Diagnosis & Control",
    source: "AgriResearch Journal · Vol. 12",
    excerpt:
      "Round, brown lesions with chlorotic halos on tomato leaves are characteristic of Cercospora infection, typically emerging in warm humid conditions.",
    url: "#",
  },
  {
    id: "c2",
    title: "Integrated Pest Management for Solanaceae",
    source: "Cornell Extension · 2023",
    excerpt:
      "Copper-based fungicides applied at 7-day intervals during high-risk periods provide effective suppression of foliar fungal pathogens.",
    url: "#",
  },
  {
    id: "c3",
    title: "Soil pH and Nutrient Availability",
    source: "FAO Soil Bulletin",
    excerpt:
      "Magnesium uptake declines significantly at pH levels above 6.5; foliar correction is faster-acting than soil amendment.",
    url: "#",
  },
];

export const initialThreads: ChatThread[] = [
  {
    id: "t1",
    title: "Tomato leaf spotting",
    preview: "Identified Cercospora leaf spot with 94% confidence...",
    updatedAt: Date.now() - 1000 * 60 * 30,
    messages: [
      {
        id: "m1",
        role: "user",
        content: "I'm seeing brown spots with yellow halos on my tomato leaves. What's going on?",
        timestamp: Date.now() - 1000 * 60 * 35,
      },
      {
        id: "m2",
        role: "assistant",
        content:
          "Based on your description, this looks like **Cercospora Leaf Spot** — a common fungal infection on tomatoes in warm, humid weather.\n\n**Recommended actions:**\n\n- Remove and destroy affected leaves\n- Apply a copper-based fungicide every 7 days\n- Improve air circulation between plants\n- Avoid overhead watering\n\nWould you like me to walk through a treatment schedule?",
        citations: [sampleCitations[0], sampleCitations[1]],
        timestamp: Date.now() - 1000 * 60 * 30,
      },
    ],
  },
  {
    id: "t2",
    title: "Optimal corn fertilization window",
    preview: "Best time is V4–V8 growth stage...",
    updatedAt: Date.now() - 1000 * 60 * 60 * 4,
    messages: [],
  },
  {
    id: "t3",
    title: "Soil moisture management — North Acre",
    preview: "Suggested drip irrigation schedule...",
    updatedAt: Date.now() - 1000 * 60 * 60 * 26,
    messages: [],
  },
  {
    id: "t4",
    title: "Cover crops for winter",
    preview: "Crimson clover and winter rye recommended...",
    updatedAt: Date.now() - 1000 * 60 * 60 * 72,
    messages: [],
  },
];

export const cropHealthData = [
  { day: "Mon", healthy: 1180, at_risk: 52, diseased: 28 },
  { day: "Tue", healthy: 1195, at_risk: 48, diseased: 30 },
  { day: "Wed", healthy: 1210, at_risk: 55, diseased: 35 },
  { day: "Thu", healthy: 1225, at_risk: 50, diseased: 32 },
  { day: "Fri", healthy: 1240, at_risk: 45, diseased: 30 },
  { day: "Sat", healthy: 1247, at_risk: 42, diseased: 38 },
  { day: "Sun", healthy: 1252, at_risk: 40, diseased: 35 },
];

export const waterUsageData = [
  { day: "Mon", liters: 4200 },
  { day: "Tue", liters: 3800 },
  { day: "Wed", liters: 4500 },
  { day: "Thu", liters: 5100 },
  { day: "Fri", liters: 4800 },
  { day: "Sat", liters: 4300 },
  { day: "Sun", liters: 3900 },
];

export const alerts = [
  {
    id: "a1",
    severity: "high" as const,
    title: "Cercospora detected — Greenhouse 2",
    description: "3 tomato plants showing early-stage infection. Immediate treatment recommended.",
    timestamp: Date.now() - 1000 * 60 * 12,
  },
  {
    id: "a2",
    severity: "medium" as const,
    title: "Soil moisture low — North Acre",
    description: "Topsoil moisture at 18%. Schedule irrigation within 24h.",
    timestamp: Date.now() - 1000 * 60 * 90,
  },
  {
    id: "a3",
    severity: "low" as const,
    title: "Frost advisory tomorrow night",
    description: "Temperatures expected to drop to 2°C. Consider row covers for sensitive crops.",
    timestamp: Date.now() - 1000 * 60 * 60 * 3,
  },
];

export type DiagnosisResult = {
  disease: string;
  scientificName: string;
  confidence: number;
  severity: "mild" | "moderate" | "severe";
  description: string;
  treatments: string[];
  citations: Citation[];
};

export const sampleDiagnosis: DiagnosisResult = {
  disease: "Cercospora Leaf Spot",
  scientificName: "Cercospora capsici",
  confidence: 0.94,
  severity: "moderate",
  description:
    "A fungal infection causing circular brown lesions with yellow halos. Common in warm, humid conditions and spreads through water splash.",
  treatments: [
    "Remove and destroy affected leaves immediately",
    "Apply copper-based fungicide every 7 days for 3 weeks",
    "Improve air circulation by pruning lower foliage",
    "Switch from overhead to drip irrigation",
    "Rotate crops next season — avoid solanaceae for 2 years",
  ],
  citations: [sampleCitations[0], sampleCitations[1]],
};

export function streamResponse(
  prompt: string,
  hasImage: boolean,
  onToken: (t: string) => void,
  onDone: (citations: Citation[]) => void,
) {
  const text = hasImage
    ? `I've analyzed the image you uploaded. The leaf shows classic symptoms of **Cercospora Leaf Spot** — circular brown lesions with chlorotic halos.\n\n**Confidence:** 94%\n\n**Recommended treatment:**\n\n- Remove affected leaves and destroy (do not compost)\n- Apply copper-based fungicide every 7 days\n- Improve airflow between plants\n- Switch to drip irrigation to reduce leaf wetness\n\nWould you like a full treatment schedule?`
    : `Great question about "${prompt.slice(0, 60)}". Based on the latest agronomic research:\n\n**Key considerations:**\n\n- Soil temperature should be above 10°C for optimal nutrient uptake\n- Apply nitrogen in split doses to reduce leaching\n- Monitor moisture levels — aim for field capacity, not saturation\n\nLet me know if you'd like me to dig deeper into any specific aspect.`;

  const tokens = text.split(/(\s+)/);
  let i = 0;
  const tick = () => {
    if (i >= tokens.length) {
      onDone([sampleCitations[0], sampleCitations[2]]);
      return;
    }
    onToken(tokens[i]);
    i++;
    setTimeout(tick, 18 + Math.random() * 30);
  };
  setTimeout(tick, 350);
}
