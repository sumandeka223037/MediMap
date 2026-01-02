"use client";
import React, {useEffect, useState } from 'react';
import { AlertCircle, Search, Pill, User, Calendar } from 'lucide-react';
export default function MedicineRecommender() {
  const [symptoms, setSymptoms] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @keyframes blob {
        0%, 100% { transform: translate(0, 0) scale(1); }
        25% { transform: translate(20px, -50px) scale(1.1); }
        50% { transform: translate(-20px, 20px) scale(0.9); }
        75% { transform: translate(50px, 50px) scale(1.05); }
      }

      @keyframes fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      @keyframes slide-up {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }

      @keyframes slide-down {
        from { opacity: 0; transform: translateY(-20px); }
        to { opacity: 1; transform: translateY(0); }
      }

      @keyframes slide-right {
        from { opacity: 0; transform: translateX(-20px); }
        to { opacity: 1; transform: translateX(0); }
      }

      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
      }

      .animate-blob { animation: blob 7s infinite; }
      .animation-delay-2000 { animation-delay: 2s; }
      .animation-delay-4000 { animation-delay: 4s; }
      .animate-fade-in { animation: fade-in 0.6s ease-out; }
      .animate-slide-up { animation: slide-up 0.6s ease-out; }
      .animate-slide-down { animation: slide-down 0.6s ease-out; }
      .animate-slide-right { animation: slide-right 0.6s ease-out; }
      .animate-shake { animation: shake 0.5s ease-out; }
    `;

    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);
  interface Recommendation {
  name: string;
  confidence?: string;
  disease: string;
  symptoms: string;
  causes?: string;
  dosage: string;
  precautions: string;
  genderWarning?: string;
}
interface HomeRemedy {
  remedy: string;
  description: string;
  icon: string;
}
  const [recommendations,setRecommendations]=useState<Recommendation[]>([]);
  const [homeRemedySuggestions, setHomeRemedySuggestions] = useState<HomeRemedy[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
interface MedicalData {
  //name?:string;
  gender: string;
  symptoms: string;
  causes: string;
 // dosage?:string;
 // precautions?:string;
  disease: string;
  medicine: string;
  //genderWarning?:string;
}
interface Remedy {
  name: string;
  dosage: string;
  precautions: string;
  ageAppropriate: boolean;
  genderWarning: boolean;
}
  const [allRemedies, setAllRemedies] = useState<Remedy[]>([]);
  const [medicalData, setMedicalData] = useState<MedicalData[]| null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [modelStatus, setModelStatus] = useState('Initializing...');
  
  // Load and parse CSV file
  useEffect(()=>{
  const loadCSVData = async () => {
  try {
    setModelStatus('Loading medical database...');

    const response = await fetch("/medicalrecords.csv");
    const csvContent = await response.text();

    const lines = csvContent.split("\n");
    const data: MedicalData[] = [];

    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim()) {
        const values = lines[i].split(",");
        const clean = values.map(v => v.replace(/"/g, "").trim());

        const row: MedicalData = {
          gender: clean[0],
          symptoms: clean[1],
          causes: clean[2],
          disease: clean[3],
          medicine: clean[4]
        };

        data.push(row);
      }
    }

    setMedicalData(data);
    setDataLoaded(true);
    setModelStatus(`AI Model ready with ${data.length} medical records`);

  } catch (error) {
    console.error("CSV Load Error:", error);
    setError("Failed to load medical database.");
  }
};

loadCSVData();
  },[]);
  // AI-powered medicine recommendation using Claude API with medical data context
  // 
  // ============================================================================
  // 🔧 ENHANCEMENT SECTION: HOW TO IMPROVE THE LLM MODEL
  // ============================================================================
  // 
  // 1. INCREASE TRAINING DATA CONTEXT:
  //    Line: const trainingContext = medicalData.filter(...).slice(0, 50)
  //    Change: .slice(0, 50) → .slice(0, 100) or more
  //    Effect: More training examples = better AI accuracy
  //
  // 2. IMPROVE PROMPT ENGINEERING:
  //    Line: const prompt = `You are a medical AI assistant...`
  //    Enhancement: Add more specific instructions like:
  //    - "Consider drug interactions"
  //    - "Factor in patient age for dosage calculations"
  //    - "Prioritize FDA-approved medications"
  //    - "Include severity assessment"
  //
  // 3. USE HIGHER TOKEN LIMIT:
  //    Line: max_tokens: 2000
  //    Change: max_tokens: 4000 (for more detailed responses)
  //    Effect: AI can provide more comprehensive recommendations
  //
  // 4. ADD MULTI-SYMPTOM ANALYSIS:
  //    Enhancement: Parse multiple symptoms separately and analyze each
  //    Example: Split "fever, cough, headache" into individual symptoms
  //
  // 5. IMPLEMENT TEMPERATURE CONTROL:
  //    Add: temperature: 0.3 (for more consistent results)
  //    Location: In the API request body alongside max_tokens
  //    Effect: Lower = more deterministic, Higher = more creative
  //
  // 6. ADD SYSTEM PROMPTS:
  //    Add: system: "You are an expert medical AI trained on..."
  //    Location: In the messages array before user message
  //    Effect: Better role definition for the AI
  //
  // 7. IMPLEMENT CHAIN-OF-THOUGHT:
  //    Add to prompt: "Think step by step before recommending"
  //    Effect: More thorough analysis and better reasoning
  //
  // 8. ADD MEDICAL ONTOLOGY:
  //    Create symptom categories and disease hierarchies
  //    Effect: Better semantic understanding
  //
  // 9. IMPLEMENT RETRIEVAL-AUGMENTED GENERATION (RAG):
  //    - Store embeddings of medical records
  //    - Retrieve most similar cases first
  //    - Pass only relevant context to AI
  //
  // 10. ADD RESPONSE VALIDATION:
  //     After AI response, validate medicine names against known database
  //     Effect: Prevent hallucinations and ensure accuracy
  //
  // ============================================================================
  
  const getAIRecommendations = async (
    userSymptoms:string
    , userGender:string, 
    userAge:string) => {
    try {
      if(!medicalData)return[];
      // 🔧 ENHANCEMENT POINT 1: Increase training data size
      // Current: slice(0, 50) - uses 50 records
      // Recommended: slice(0, 100) or remove slice for all records
      const trainingContext = medicalData
        .filter(record => {
          const genderMatch = record.gender.toLowerCase().startsWith(userGender.toLowerCase().charAt(0));
          return genderMatch;
        })
        .slice(0, 50) // ⬅️ CHANGE THIS NUMBER to increase training data
        .map(record => `Gender: ${record.gender}, Symptoms: ${record.symptoms}, Disease: ${record.disease}, Medicine: ${record.medicine}`)
        .join('\n');

      // 🔧 ENHANCEMENT POINT 2: Improve prompt engineering
      // Add more specific medical instructions below
      const prompt = `You are a medical AI assistant trained on a database of medical records. Analyze the patient's symptoms and provide medicine recommendations.

MEDICAL RECORDS DATABASE (Training Data):
${trainingContext}

PATIENT INFORMATION:
- Gender: ${userGender}
- Age: ${userAge} years
- Symptoms: ${userSymptoms}

ANALYSIS INSTRUCTIONS:
- Consider the patient's age when recommending dosages
- Match symptoms precisely with the training data
- Prioritize evidence-based recommendations from the database
- Include confidence levels (high/medium/low) for each recommendation
- Consider potential drug interactions and contraindications

⬇️ ADD MORE INSTRUCTIONS HERE TO IMPROVE AI PERFORMANCE ⬇️
Example additions:
- Factor in severity of symptoms
- Consider allergies and pre-existing conditions
- Include alternative treatments
- Provide time-to-effect estimates

Based on the medical records above and the patient's information, provide medicine recommendations in the following JSON format ONLY (no other text):

[
  {
    "name": "Medicine name",
    "disease": "Likely disease/condition",
    "symptoms": "Matching symptoms from database",
    "causes": "Possible causes",
    "dosage": "Age-appropriate dosage instructions",
    "precautions": "Important precautions and warnings",
    "confidence": "high/medium/low"
  }
]

Provide 2-4 most relevant recommendations based on the training data. Consider the patient's age for dosage safety.`;

      // 🔧 ENHANCEMENT POINT 3: Adjust API parameters
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", // ⬅️ Can upgrade to Opus for better performance
          max_tokens: 2000, // ⬅️ INCREASE THIS (e.g., 4000) for more detailed responses
          // temperature: 0.3, // ⬅️ UNCOMMENT & ADJUST (0.0-1.0) for consistency control
          // top_p: 0.9, // ⬅️ ADD THIS for diversity control
          messages: [
            // 🔧 ENHANCEMENT POINT 4: Add system message
            // {
            //   role: "system",
            //   content: "You are an expert medical AI assistant with deep knowledge of pharmacology and diagnostics."
            // },
            {
              role: "user",
              content: prompt
            }
          ]
        })
      });

      const data = await response.json();
      
      // Extract text from response
      let responseText = '';
      if (data.content) {
        for (const block of data.content) {
          if (block.type === 'text') {
            responseText += block.text;
          }
        }
      }

      // 🔧 ENHANCEMENT POINT 5: Add response validation
      // Parse JSON recommendations
      try {
        const jsonMatch = responseText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const recommendations = JSON.parse(jsonMatch[0]);
          
          // ⬇️ ADD VALIDATION HERE ⬇️
          // Example: Check if recommended medicines exist in database
          // const validatedRecs = recommendations.filter(rec => 
          //   medicalData.some(record => 
          //     record.medicine.toLowerCase().includes(rec.name.toLowerCase())
          //   )
          // );
          interface Recommendation {
  name: string;
  [key: string]: unknown; // fallback for extra fields you spread
}

          return recommendations.map((rec : Recommendation) => ({
            ...rec,
            ageAppropriate: true,
            genderWarning: getGenderWarning(rec.name, userGender)
          }));
        }
      } catch (parseError) {
        console.error('Error parsing AI response:', parseError);
      }

      // Fallback to CSV-based matching if AI parsing fails
      return findMatchingMedicines(userSymptoms, userGender, userAge);
    } catch (error) {
      console.error('Error getting AI recommendations:', error);
      // Fallback to CSV-based matching
      return findMatchingMedicines(userSymptoms, userGender, userAge);
    }
  };

  // ============================================================================
  // 🔧 ENHANCEMENT SECTION: ADDITIONAL MODEL IMPROVEMENTS
  // ============================================================================
  // 
  // ADVANCED ENHANCEMENTS (For Expert Users):
  // 
  // 1. IMPLEMENT ENSEMBLE MODELS:
  //    - Call multiple AI models 
  //    - Combine their recommendations
  //    - Use voting or weighted averaging
  //
  // 2. ADD SEMANTIC SEARCH:
  //    - Use embeddings to find similar cases
  //    - Only pass most relevant records to AI
  //    - Reduces context size, improves accuracy
  //
  // 3. IMPLEMENT FINE-TUNING:
  //    - If Anthropic offers fine-tuning, create custom model
  //    - Train specifically on your medical records
  //    - Requires significant data (1000+ records)
  //
  // 4. ADD FEEDBACK LOOP:
  //    - Collect user feedback on recommendations
  //    - Use to improve prompts over time
  //    - Store successful patterns
  //
  // 5. MULTI-STAGE REASONING:
  //    - Stage 1: Diagnose disease
  //    - Stage 2: Recommend treatment
  //    - Stage 3: Validate against database
  //
  // 6. ADD CONTRAINDICATION CHECKING:
  //    - Create database of drug interactions
  //    - Check recommendations against common allergies
  //    - Flag dangerous combinations
  //
  // 7. IMPLEMENT CACHING:
  //    - Cache common symptom-medicine pairs
  //    - Reduce API calls and improve speed
  //    - Use localStorage for session persistence
  //
  // 8. ADD CONFIDENCE CALIBRATION:
  //    - Track AI accuracy over time
  //    - Adjust confidence thresholds
  //    - Filter low-confidence results
  //
  // 9. INTEGRATE EXTERNAL APIs:
  //    - FDA drug database
  //    - Medical terminology APIs
  //    - Drug interaction checkers
  //
  // 10. IMPLEMENT A/B TESTING:
  //     - Test different prompts
  //     - Measure which produces better results
  //     - Continuously improve
  //
  // ============================================================================
interface HomeRemedy {
  remedy: string;
  description: string;
}

  const homeRemedies : Record<string,HomeRemedy[]> = {
    'fever': [
      { 
        remedy: 'Stay Hydrated',
        description: 'Drink plenty of water, herbal teas, and clear broths to prevent dehydration.',
        icon: '💧'
      },
      { 
        remedy: 'Cool Compress',
        description: 'Apply a cool, damp washcloth to your forehead and wrists to help reduce temperature.',
        icon: '🧊'
      },
      { 
        remedy: 'Rest',
        description: 'Get plenty of sleep and avoid strenuous activities to help your body recover.',
        icon: '😴'
      }
    ],
    'headache': [
      { 
        remedy: 'Cold/Warm Compress',
        description: 'Apply a cold compress to your forehead or a warm compress to the back of your neck.',
        icon: '🧊'
      },
      { 
        remedy: 'Stay Hydrated',
        description: 'Dehydration can cause headaches. Drink 8-10 glasses of water throughout the day.',
        icon: '💧'
      },
      { 
        remedy: 'Ginger Tea',
        description: 'Drink ginger tea to reduce inflammation and provide natural pain relief.',
        icon: '🫖'
      },
      { 
        remedy: 'Peppermint Oil',
        description: 'Apply diluted peppermint oil to temples for a cooling, soothing effect.',
        icon: '🌿'
      }
    ],
    'cold': [
      { 
        remedy: 'Honey & Lemon',
        description: 'Mix honey and lemon in warm water. Soothes throat and boosts immunity.',
        icon: '🍯'
      },
      { 
        remedy: 'Steam Inhalation',
        description: 'Inhale steam from hot water to clear nasal passages and ease congestion.',
        icon: '♨️'
      },
      { 
        remedy: 'Vitamin C',
        description: 'Eat citrus fruits, berries, and bell peppers to boost your immune system.',
        icon: '🍊'
      },
      { 
        remedy: 'Garlic',
        description: 'Consume raw or cooked garlic for its natural antiviral and antibacterial properties.',
        icon: '🧄'
      }
    ],
    'cough': [
      { 
        remedy: 'Honey',
        description: 'Take a spoonful of honey to coat and soothe your throat naturally.',
        icon: '🍯'
      },
      { 
        remedy: 'Ginger Tea',
        description: 'Drink warm ginger tea to reduce inflammation and ease coughing.',
        icon: '🫖'
      },
      { 
        remedy: 'Turmeric Milk',
        description: 'Mix turmeric powder in warm milk for its anti-inflammatory properties.',
        icon: '🥛'
      }
    ],
    'stomach pain': [
      { 
        remedy: 'Ginger',
        description: 'Chew fresh ginger or drink ginger tea to ease nausea and stomach discomfort.',
        icon: '🫖'
      },
      { 
        remedy: 'Peppermint Tea',
        description: 'Drink peppermint tea to relax stomach muscles and reduce pain.',
        icon: '🌿'
      },
      { 
        remedy: 'BRAT Diet',
        description: 'Eat bananas, rice, applesauce, and toast for easy digestion.',
        icon: '🍌'
      },
      { 
        remedy: 'Warm Water',
        description: 'Sip warm water to aid digestion and provide comfort.',
        icon: '💧'
      }
    ],
    'allergy': [
      { 
        remedy: 'Saline Rinse',
        description: 'Use a saline nasal rinse to clear allergens from nasal passages.',
        icon: '💧'
      },
      { 
        remedy: 'Local Honey',
        description: 'Consume local honey daily to build tolerance to local pollen.',
        icon: '🍯'
      },
      { 
        remedy: 'Green Tea',
        description: 'Drink green tea for its natural antihistamine properties.',
        icon: '🍵'
      }
    ],
    'nausea': [
      { 
        remedy: 'Ginger',
        description: 'Chew fresh ginger or drink ginger ale to settle your stomach.',
        icon: '🫖'
      },
      { 
        remedy: 'Lemon',
        description: 'Smell fresh lemon or drink lemon water to reduce nausea.',
        icon: '🍋'
      },
      { 
        remedy: 'Deep Breathing',
        description: 'Practice slow, deep breathing exercises to calm your stomach.',
        icon: '🧘'
      }
    ]
  };
  const data = {
  fever: [
    {
      name: "Paracetamol",
      dosage: "Adults: 500–1000mg every 4–6 hours\nChildren (6–12 yrs): Adjust dose",
      precautions: "Do not exceed 4000mg per day. Avoid alcohol.",
      ageRestriction: { min: 6, max: 100 },
      genderNote: null
    },
    {
      name: "Ibuprofen",
      dosage: "Adults: 200–400mg every 4–6 hours",
      precautions: "Avoid if history of ulcers or kidney disease.",
      ageRestriction: { min: 12, max: 100 },
      genderNote: null
    }
  ],
    'headache': [
      { 
        name: 'Aspirin', 
        dosage: 'Adults: 300-900mg every 4-6 hours\nNot for children under 16',
        precautions: 'Take with food. Not for children under 16.',
        ageRestriction: { min: 16, max: 100 },
        genderNote: null
      },
      { 
        name: 'Paracetamol', 
        dosage: 'Adults: 500-1000mg every 4-6 hours\nChildren (6-12 yrs): 250-500mg every 4-6 hours',
        precautions: 'Do not exceed 4000mg per day.',
        ageRestriction: { min: 6, max: 100 },
        genderNote: null
      }
    ],
    'cold': [
      { 
        name: 'Cetirizine', 
        dosage: 'Adults & Children (6+ yrs): 10mg once daily',
        precautions: 'May cause drowsiness.',
        ageRestriction: { min: 6, max: 100 },
        genderNote: null
      },
      { 
        name: 'Phenylephrine', 
        dosage: 'Adults: 10mg every 4 hours\nChildren (6-12 yrs): 5mg every 4 hours',
        precautions: 'Avoid if you have high blood pressure.',
        ageRestriction: { min: 6, max: 100 },
        genderNote: null
      }
    ],
    'cough': [
      { 
        name: 'Dextromethorphan', 
        dosage: 'Adults: 15-30mg every 4-6 hours\nChildren (6-12 yrs): 5-10mg every 4 hours',
        precautions: 'Do not exceed recommended dose.',
        ageRestriction: { min: 6, max: 100 },
        genderNote: null
      }
    ],
    'stomach pain': [
      { 
        name: 'Omeprazole', 
        dosage: 'Adults: 20mg once daily\nNot recommended for children without prescription',
        precautions: 'Take before meals.',
        ageRestriction: { min: 18, max: 100 },
        genderNote: null
      },
      { 
        name: 'Antacid', 
        dosage: 'Adults & Children (12+ yrs): 1-2 tablets as needed',
        precautions: 'Take between meals.',
        ageRestriction: { min: 12, max: 100 },
        genderNote: null
      }
    ],
    'diarrhea': [
      { 
        name: 'Loperamide', 
        dosage: 'Adults: 4mg initially, then 2mg after each loose stool\nChildren (6-12 yrs): Consult doctor',
        precautions: 'Stay hydrated. Consult doctor if symptoms persist.',
        ageRestriction: { min: 12, max: 100 },
        genderNote: null
      }
    ],
    'allergy': [
      { 
        name: 'Cetirizine', 
        dosage: 'Adults & Children (6+ yrs): 10mg once daily',
        precautions: 'May cause drowsiness.',
        ageRestriction: { min: 6, max: 100 },
        genderNote: null
      },
      { 
        name: 'Loratadine', 
        dosage: 'Adults & Children (6+ yrs): 10mg once daily',
        precautions: 'Non-drowsy formula.',
        ageRestriction: { min: 6, max: 100 },
        genderNote: null
      }
    ],
    'nausea': [
      { 
        name: 'Domperidone', 
        dosage: 'Adults: 10mg three times daily\nChildren: Consult doctor',
        precautions: 'Take before meals.',
        ageRestriction: { min: 18, max: 100 },
        genderNote: 'Pregnant women should consult doctor'
      }
    ],
    'sore throat': [
  {
    name: "Lozenges (e.g., Strepsils)",
    dosage: "Adults & Children (6+ yrs): 1 lozenge every 2–3 hours",
    precautions: "Do not exceed recommended limit. Avoid hot drinks immediately after use.",
    ageRestriction: { min: 6, max: 100 },
    genderNote: null
  },
  {
    name: "Salt Water Gargle",
    dosage: "Gargle warm salt water 2–3 times a day",
    precautions: "Do not swallow the solution.",
    ageRestriction: { min: 5, max: 100 },
    genderNote: null
  }
],

'body pain': [
  {
    name: "Ibuprofen",
    dosage: "Adults: 200–400mg every 4–6 hours",
    precautions: "Avoid if you have ulcers, kidney disease, or stomach issues.",
    ageRestriction: { min: 12, max: 100 },
    genderNote: null
  },
  {
    name: "Paracetamol",
    dosage: "Adults: 500–1000mg every 4–6 hours",
    precautions: "Do not exceed 4000mg/day.",
    ageRestriction: { min: 6, max: 100 },
    genderNote: null
  }
],

'acidity': [
  {
    name: "Pantoprazole",
    dosage: "Adults: 40mg once daily",
    precautions: "Take before food. Not recommended for long-term without doctor's advice.",
    ageRestriction: { min: 18, max: 100 },
    genderNote: null
  },
  {
    name: "Antacid Gel",
    dosage: "Adults: 1–2 teaspoons after meals",
    precautions: "Avoid overuse if you have kidney issues.",
    ageRestriction: { min: 12, max: 100 },
    genderNote: null
  }
],

'gas / bloating': [
  {
    name: "Simethicone",
    dosage: "Adults: 40–80mg after meals",
    precautions: "Safe for most adults but do not exceed recommended dose.",
    ageRestriction: { min: 6, max: 100 },
    genderNote: null
  },
  {
    name: "Activated Charcoal",
    dosage: "Adults: 260–520mg as needed",
    precautions: "May reduce absorption of medicines. Take 2 hours apart from other drugs.",
    ageRestriction: { min: 12, max: 100 },
    genderNote: null
  }
],

'vomiting': [
  {
    name: "ORS (Oral Rehydration Solution)",
    dosage: "Sip small amounts frequently until hydrated",
    precautions: "Use only WHO-approved ORS packets.",
    ageRestriction: { min: 0, max: 100 },
    genderNote: null
  },
  {
    name: "Doxylamine + Pyridoxine",
    dosage: "Adults: 1 tablet at bedtime; max 4 tablets/day",
    precautions: "May cause drowsiness.",
    ageRestriction: { min: 18, max: 100 },
    genderNote: "Pregnant women commonly use but consult doctor first"
  }
],

'constipation': [
  {
    name: "Isabgol (Psyllium Husk)",
    dosage: "Adults: 1–2 teaspoons with warm water at night",
    precautions: "Drink plenty of water.",
    ageRestriction: { min: 10, max: 100 },
    genderNote: null
  },
  {
    name: "Lactulose",
    dosage: "Adults: 15–30ml once daily",
    precautions: "May cause gas initially.",
    ageRestriction: { min: 12, max: 100 },
    genderNote: null
  }
],

'mild skin rash': [
  {
    name: "Calamine Lotion",
    dosage: "Apply 1–2 times daily on affected area",
    precautions: "Avoid over broken skin.",
    ageRestriction: { min: 2, max: 100 },
    genderNote: null
  },
  {
    name: "Cetirizine",
    dosage: "Adults & Children (6+ yrs): 10mg once daily",
    precautions: "May cause mild drowsiness.",
    ageRestriction: { min: 6, max: 100 },
    genderNote: null
  }
],

'back pain': [
  {
    name: "Ibuprofen",
    dosage: "Adults: 200–400mg every 4–6 hours",
    precautions: "Avoid if you have kidney problems or ulcers.",
    ageRestriction: { min: 18, max: 100 },
    genderNote: null
  },
  {
    name: "Topical Pain Relief Gel",
    dosage: "Apply thin layer 2–3 times daily",
    precautions: "Avoid on open wounds.",
    ageRestriction: { min: 12, max: 100 },
    genderNote: null
  }
]

};


  const fetchHomeRemediesFromWeb = async (symptom:string) => {
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: `Search the web for natural home remedies for ${symptom}. Provide 4-5 practical, safe home remedies with brief descriptions. Format as JSON array with structure: [{"remedy": "name", "description": "how to use", "icon": "emoji"}]. Only return the JSON array, no other text.`
            }
          ],
          tools: [
            {
              "type": "web_search_20250305",
              "name": "web_search"
            }
          ]
        })
      });

      const data = await response.json();
      
      // Extract text from response
      let remediesText = '';
      if (data.content) {
        for (const block of data.content) {
          if (block.type === 'text') {
            remediesText += block.text;
          }
        }
      }
      
      // Try to parse JSON from the response
      try {
        // Remove markdown code blocks if present
        const jsonMatch = remediesText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const remedies = JSON.parse(jsonMatch[0]);
          return remedies.map((remedy:Remedy) => ({
            ...remedy,
            symptom: symptom
          }));
        }
      } catch (parseError) {
        console.error('Error parsing remedies:', parseError);
      }

      // Fallback to default remedies if parsing fails
      return homeRemedies[symptom] || [];
    } catch (error) {
      console.error('Error fetching remedies:', error);
      return homeRemedies[symptom] || [];
    }
  };

  const findMatchingMedicines = (userSymptoms:string, userGender:string, userAge:string) => {
    if (!medicalData || medicalData.length === 0) {
      return [];
    }

    const normalizedSymptoms = userSymptoms.toLowerCase().trim();
    const normalizedGender = userGender.toLowerCase();
    
    const matches = [];
    const seenMedicines = new Set();

    for (const record of medicalData) {
      // Clean and normalize gender
      const recordGender = record.gender.toLowerCase().replace(/\s+/g, '').trim();
      if (!recordGender.startsWith(normalizedGender.charAt(0))) {
        continue; // Skip if gender doesn't match
      }

      // Check if any symptom matches
      const recordSymptoms = record.symptoms.toLowerCase();
      const symptomWords = normalizedSymptoms.split(/[\s,]+/).filter(w => w.length > 3);
      
      let hasMatch = false;
      for (const word of symptomWords) {
        if (recordSymptoms.includes(word)) {
          hasMatch = true;
          break;
        }
      }

      if (hasMatch && record.medicine && !seenMedicines.has(record.medicine)) {
        seenMedicines.add(record.medicine);
        
        matches.push({
          name: record.medicine,
          disease: record.disease || 'General condition',
          symptoms: record.symptoms,
          causes: record.causes || 'Various causes',
          dosage: getDosageInfo(record.medicine, Number(userAge)),
          precautions: getPrecautions(record.medicine),
          ageAppropriate: true,
          genderWarning: getGenderWarning(record.medicine, userGender)
        });
      }
    }

    return matches;
  };

  const getDosageInfo = (medicine:string, age:number) => {
    const ageNum = parseInt(age.toString());
    
    // Default dosage information based on medicine type
    const dosageMap = {
      'ibuprofen': ageNum < 12 ? 'Children (6-12 yrs): 200mg every 6-8 hours\nNot for children under 6' : 'Adults: 400-600mg every 6-8 hours\nMax 2400mg per day',
      'paracetamol': ageNum < 12 ? 'Children (6-12 yrs): 250-500mg every 4-6 hours' : 'Adults: 500-1000mg every 4-6 hours\nMax 4000mg per day',
      'acetaminophen': ageNum < 12 ? 'Children (6-12 yrs): 10-15mg/kg every 4-6 hours' : 'Adults: 325-650mg every 4-6 hours',
      'rest': 'Get plenty of rest and sleep\n7-9 hours recommended for adults',
      'fluids': 'Drink 8-10 glasses of water daily\nIncrease intake if fever present',
      'nsaids': ageNum < 18 ? 'Consult doctor for appropriate dosage' : 'As prescribed by healthcare provider',
      'antihistamine': ageNum < 12 ? 'Children: Consult pediatrician' : 'Adults: Follow package instructions',
      'antacids': 'Take 1-2 tablets after meals\nDo not exceed recommended dose',
      'oral rehydration': 'Mix ORS packet in 1L water\nDrink frequently in small amounts',
      'penicillin': 'As prescribed by doctor\nComplete full course',
      'antibiotics': 'Take as prescribed by healthcare provider\nComplete full course even if feeling better',
      'inhalers': 'Use as directed by healthcare provider\nRinse mouth after use',
      'pain relievers': ageNum < 12 ? 'Consult pediatrician for dosage' : 'Follow package instructions\nTake with food'
    };

    const medicineLower = medicine.toLowerCase();
    for (const [key, value] of Object.entries(dosageMap)) {
      if (medicineLower.includes(key)) {
        return value;
      }
    
    return "";
  }
  };

  const getPrecautions = (medicine:string) => {
    const precautionMap = {
      'ibuprofen': 'Take with food. Avoid if you have stomach ulcers or kidney problems.',
      'paracetamol': 'Do not exceed maximum daily dose. Avoid alcohol.',
      'acetaminophen': 'Do not combine with other products containing acetaminophen.',
      'nsaids': 'May cause stomach upset. Take with food.',
      'antihistamine': 'May cause drowsiness. Avoid driving if affected.',
      'antacids': 'Take between meals. May interact with other medications.',
      'antibiotics': 'Complete full course. May cause stomach upset.',
      'penicillin': 'Check for allergies before use. Take on empty stomach.',
      'inhalers': 'Rinse mouth after use to prevent infections.',
      'rest': 'Ensure comfortable sleeping environment.',
      'fluids': 'Avoid caffeinated beverages. Water is best.',
      'oral rehydration': 'Continue until symptoms improve.',
      'pain relievers': 'Do not exceed recommended dose. Consult doctor if pain persists.'
    };

    const medicineLower = medicine.toLowerCase();
    for (const [key, value] of Object.entries(precautionMap)) {
      if (medicineLower.includes(key)) {
        return value;
      }
    }

    return 'Consult healthcare provider before use. Follow prescribed instructions.';
  };

  const getGenderWarning = (medicine:string, gender:string) => {
    if (gender.toLowerCase() === 'female') {
      const medicineLower = medicine.toLowerCase();
      if (medicineLower.includes('nsaid') || medicineLower.includes('ibuprofen')) {
        return 'Pregnant or nursing women should consult doctor before use';
      }
      if (medicineLower.includes('antibiotic') || medicineLower.includes('penicillin')) {
        return 'Inform doctor if pregnant, planning pregnancy, or breastfeeding';
      }
    }
    return null;
  };

  const handleSearch = async () => {
    setError('');
    setRecommendations([]);
    setHomeRemedySuggestions([]);

    if (!dataLoaded) {
      setError('Medical database is still loading. Please wait a moment and try again.');
      return;
    }

    if (!symptoms.trim()) {
      setError('Please enter your symptoms');
      return;
    }

    if (!gender) {
      setError('Please select your gender');
      return;
    }
    const ageNum = parseInt(age.toString());
    if (!ageNum || ageNum < 0 || ageNum > 120) {
      setError('Please enter a valid age (0-120)');
      return;
    }

    setLoading(true);
    setModelStatus('AI analyzing your symptoms...');

    try {
      // Get AI-powered recommendations
      const aiRecommendations = await getAIRecommendations(symptoms, gender, age);
      if(!medicalData)return[];
      if (aiRecommendations.length === 0) {
        setError('No matching recommendations found. Please consult a healthcare professional.');
        setModelStatus(`AI Model ready with ${medicalData.length} medical records`);
      } else {
        setRecommendations(aiRecommendations);
        setModelStatus(`AI Model ready with ${medicalData.length} medical records`);
        
        // Fetch home remedies for the symptoms
        const symptomWords = symptoms.toLowerCase().split(/[\s,]+/).filter(w => w.length > 3);
        const uniqueSymptoms = [...new Set(symptomWords)];
        
        let allRemedies:HomeRemedy[] = [];
        for (const symptom of uniqueSymptoms.slice(0, 2)) {
          try {
            const webRemedies = await fetchHomeRemediesFromWeb(symptom);
            allRemedies = [...allRemedies, ...webRemedies];
          } catch (err) {
            console.error('Error fetching remedies for', symptom, err);
          }
        }
        
        setHomeRemedySuggestions(allRemedies);
      }
    } catch (error) {
      console.error('Error in search:', error);
      setError('An error occurred while searching. Please try again.');
      setModelStatus(`AI Model ready with ${medicalData?.length||0} medical records`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#40916c] via-[#2d6a4f] to-[#1b4332] relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-[#52b788] rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-[#74c69d] rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-[#40916c] rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="flex justify-center items-center gap-3 mb-4">
            <Pill className="w-12 h-12 text-[#95d5b2] animate-pulse" />
            <h1 className="text-4xl font-bold text-white drop-shadow-lg">MediMyst - A Medicine Recommendation System</h1>
          </div>
          <p className="text-[#d8f3dc] max-w-2xl mx-auto mb-3">
            Get personalized medicine recommendations powered by AI trained on medical records.
            Always consult a healthcare professional for serious conditions.
          </p>
          <div className="flex items-center justify-center gap-2 text-[#95d5b2] text-sm">
            <div className="w-2 h-2 bg-[#52b788] rounded-full animate-pulse"></div>
            <span>{modelStatus}</span>
          </div>
        </div>

        {/* Input Section */}
        <div className="max-w-3xl mx-auto bg-gradient-to-br from-[#2d6a4f] to-[#1b4332] rounded-2xl shadow-2xl p-8 mb-8 border border-[#52b788] animate-slide-up backdrop-blur-sm">
          <div className="space-y-6">
            {/* User Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Gender Selection */}
              <div className="transform transition-all duration-300 hover:scale-105">
                <label className="flex items-center gap-2 text-sm font-semibold text-[#b7e4c7] mb-3">
                  <User className="w-4 h-4 text-[#95d5b2]" />
                  Gender
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={gender === 'male'}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-4 h-4 text-[#40916c] focus:ring-[#52b788]"
                    />
                    <span className="text-[#d8f3dc] group-hover:text-[#95d5b2] transition-colors">Male</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={gender === 'female'}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-4 h-4 text-[#40916c] focus:ring-[#52b788]"
                    />
                    <span className="text-[#d8f3dc] group-hover:text-[#95d5b2] transition-colors">Female</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      name="gender"
                      value="other"
                      checked={gender === 'other'}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-4 h-4 text-[#40916c] focus:ring-[#52b788]"
                    />
                    <span className="text-[#d8f3dc] group-hover:text-[#95d5b2] transition-colors">Other</span>
                  </label>
                </div>
              </div>

              {/* Age Input */}
              <div className="transform transition-all duration-300 hover:scale-105">
                <label className="flex items-center gap-2 text-sm font-semibold text-[#b7e4c7] mb-3">
                  <Calendar className="w-4 h-4 text-[#95d5b2]" />
                  Age
                </label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="Enter your age"
                  className="w-full px-4 py-3 bg-[#1b4332] border-2 border-[#40916c] text-[#d8f3dc] placeholder-[#74c69d] rounded-lg focus:outline-none focus:border-[#52b788] focus:ring-2 focus:ring-[#52b788] focus:ring-opacity-50 transition-all duration-300"
                />
              </div>
            </div>

            {/* Symptoms Input */}
            <div className="transform transition-all duration-300 hover:scale-105">
              <label className="flex items-center gap-2 text-sm font-semibold text-[#b7e4c7] mb-3">
                <Search className="w-4 h-4 text-[#95d5b2]" />
                Symptoms
              </label>
              <textarea
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Describe your symptoms (e.g., fever, headache, cold, cough, stomach pain)"
                className="w-full px-4 py-3 bg-[#1b4332] border-2 border-[#40916c] text-[#d8f3dc] placeholder-[#74c69d] rounded-lg focus:outline-none focus:border-[#52b788] focus:ring-2 focus:ring-[#52b788] focus:ring-opacity-50 resize-none transition-all duration-300" rows={4}
              />
            </div>

            {/* Search Button */}
            <button
              onClick={handleSearch}
              disabled={loading || !dataLoaded}
              className="w-full bg-gradient-to-r from-[#40916c] to-[#52b788] text-white font-semibold py-4 rounded-lg hover:from-[#52b788] hover:to-[#74c69d] transition-all duration-300 transform hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 active:scale-95"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>AI analyzing symptoms...</span>
                </>
              ) : (
                <>
                  <span className="text-xl">🤖</span>
                  <span>Get AI-Powered Recommendations</span>
                </>
              )}
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-6 p-4 bg-red-900 bg-opacity-50 border-l-4 border-red-500 rounded-lg flex items-start gap-3 animate-shake backdrop-blur-sm">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5 animate-pulse" />
              <p className="text-red-200">{error}</p>
            </div>
          )}
        </div>

        {/* User Info Display */}
        {(gender || age) && (
          <div className="max-w-3xl mx-auto mb-6 p-4 bg-[#2d6a4f] bg-opacity-60 backdrop-blur-sm rounded-lg border border-[#52b788] animate-slide-down">
            <p className="text-[#d8f3dc] text-sm">
              <strong>Profile:</strong> {gender && `${gender.charAt(0).toUpperCase() + gender.slice(1)}`}
              {age && `, ${age} years old`}
            </p>
          </div>
        )}
        

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="max-w-3xl mx-auto animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2 animate-slide-right">
                <Pill className="w-6 h-6 text-[#436954]" />
                AI-Recommended Medicines
              </h2>
              <span className="px-3 py-1 bg-[#52b788] bg-opacity-50 text-[#d8f3dc] rounded-full text-xs font-medium backdrop-blur-sm flex items-center gap-1">
                <span className="text-sm">🤖</span> AI-Powered
              </span>
            </div>
            <div className="space-y-4">
              {recommendations.map((med, index) => (
                <div 
                  key={index} 
                  className="bg-gradient-to-br from-[#2d6a4f] to-[#1b4332] rounded-xl shadow-2xl p-6 border-2 border-[#40916c] hover:border-[#52b788] transition-all duration-300 transform hover:scale-105 hover:shadow-[#40916c]/50 animate-slide-up backdrop-blur-sm"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-bold text-[#95d5b2]">{med.name}</h3>
                      {med.confidence && (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          med.confidence === 'high' ? 'bg-green-600 text-white' :
                          med.confidence === 'medium' ? 'bg-yellow-600 text-white' :
                          'bg-gray-600 text-white'
                        }`}>
                          {med.confidence} confidence
                        </span>
                      )}
                    </div>
                    <span className="px-3 py-1 bg-[#40916c] text-[#d8f3dc] rounded-full text-sm font-medium">
                      {med.disease}
                    </span>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="transform transition-all duration-300 hover:translate-x-2">
                      <p className="text-sm font-semibold text-[#b7e4c7] mb-1">Symptoms Matched:</p>
                      <p className="text-[#d8f3dc] text-sm">{med.symptoms}</p>
                    </div>

                    {med.name && (
                      <div className="transform transition-all duration-300 hover:translate-x-2">
                        <p className="text-sm font-semibold text-[#b7e4c7] mb-1">Medicine Name:</p>
                        <p className="text-[#d8f3dc] text-sm">{med.name}</p>
                      </div>
                    )}
                    
                    <div className="transform transition-all duration-300 hover:translate-x-2">
                      <p className="text-sm font-semibold text-[#b7e4c7] mb-1">Dosage:</p>
                      <p className="text-[#d8f3dc] whitespace-pre-line text-sm">{med.dosage}</p>
                    </div>
                    
                    <div className="transform transition-all duration-300 hover:translate-x-2">
                      <p className="text-sm font-semibold text-[#b7e4c7] mb-1">Precautions:</p>
                      <p className="text-[#d8f3dc] text-sm">{med.precautions}</p>
                    </div>

                    {med.genderWarning && (
                      <div className="mt-3 p-3 bg-yellow-900 bg-opacity-50 border-l-4 border-yellow-500 rounded animate-pulse backdrop-blur-sm">
                        <p className="text-yellow-200 text-sm font-medium flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" />
                          {med.genderWarning}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            </div>
        )}  
           {/* Disclaimer */}
            <div className="mt-8 p-6 bg-yellow-900 bg-opacity-50 border-l-4 border-yellow-500 rounded-lg animate-fade-in backdrop-blur-sm">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <p className="font-semibold text-yellow-200 mb-2">Important Disclaimer</p>
                  <p className="text-yellow-100 text-sm">
                    These recommendations are generated by an AI model trained on medical records. 
                    The AI analyzes patterns in symptoms, diseases, and treatments to provide personalized suggestions. 
                    However, this tool is not a substitute for professional medical advice. Always consult a healthcare 
                    professional before starting any medication, especially if you have underlying health conditions, 
                    are pregnant, or are taking other medications.
                  </p>
                </div>
              </div>
            </div>
          </div>

        {/* Home Remedies Section */}
        {homeRemedySuggestions.length > 0 && (
          <div className="max-w-3xl mx-auto mt-12 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2 animate-slide-right">
                <span className="text-3xl">🌿</span>
                Natural Home Remedies
              </h2>
              <span className="px-3 py-1 bg-[#52b788] bg-opacity-50 text-[#d8f3dc] rounded-full text-xs font-medium backdrop-blur-sm">
                From Web Search
              </span>
            </div>
            <p className="text-[#b7e4c7] mb-6 text-sm">
              These natural remedies have been gathered from trusted health sources on the web. Try these alongside or as alternatives to medication.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {homeRemedySuggestions.map((remedy, index) => (
                <div 
                  key={index}
                  className="bg-gradient-to-br from-[#2d6a4f] to-[#1b4332] rounded-xl shadow-xl p-5 border-2 border-[#40916c] hover:border-[#74c69d] transition-all duration-300 transform hover:scale-105 hover:shadow-[#52b788]/50 animate-slide-up backdrop-blur-sm"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-start gap-4">
                    <span className="text-4xl flex-shrink-0 animate-bounce" style={{ animationDelay: `${index * 200}ms` }}>
                      {remedy.icon}
                    </span>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-[#95d5b2] mb-2">
                        {remedy.remedy}
                      </h3>
                      <p className="text-[#d8f3dc] text-sm leading-relaxed">
                        {remedy.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Natural Remedy Disclaimer */}
            <div className="mt-6 p-4 bg-[#2d6a4f] bg-opacity-60 border-l-4 border-[#74c69d] rounded-lg backdrop-blur-sm">
              <p className="text-[#b7e4c7] text-sm flex items-start gap-2">
                <span className="text-lg">💡</span>
                <span>
                  <strong>Tip:</strong> Home remedies work best when combined with proper rest, hydration, and a healthy diet. These suggestions are gathered from web sources and should not replace professional medical advice. If symptoms persist for more than a few days or worsen, please seek medical attention.
                </span>
              </p>
            </div>
          </div>
        )}
      </div>
  );
}