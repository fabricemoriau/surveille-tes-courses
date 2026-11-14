/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Allow Capacitor native APK WebView origins & mobile PWA requests
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const allowedOrigins = [
    "capacitor://localhost",
    "http://localhost",
    "https://localhost",
    "http://localhost:3000",
  ];
  if (origin && (allowedOrigins.includes(origin) || origin.endsWith(".run.app"))) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json({ limit: "15mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "scan-tes-courses", timestamp: new Date().toISOString() });
});

// Initialize GoogleGenAI client lazily or with a fallback check
let aiClient: GoogleGenAI | null = null;
const API_KEY = process.env.GEMINI_API_KEY || "";

function getAIClient(): GoogleGenAI | null {
  if (!aiClient && API_KEY && API_KEY !== "MY_GEMINI_API_KEY") {
    try {
      aiClient = new GoogleGenAI({
        apiKey: API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    } catch (e) {
      console.error("Erreur lors de l'initialisation du client Gemini:", e);
    }
  }
  return aiClient;
}

// 1. API: Receipt Scanner using Gemini 3.5 Flash
app.post("/api/scan-receipt", async (req, res) => {
  const { imageBase64, mimeType } = req.body;

  if (!imageBase64) {
    return res.status(400).json({ error: "L'image en base64 est requise." });
  }

  const ai = getAIClient();

  if (!ai) {
    console.warn("Pas de clé API Gemini ou clé par défaut détectée. Lancement d'une simulation OCR.");
    
    // Simulate high-fidelity OCR extraction based on common receipt models
    setTimeout(() => {
      // Return a very detailed and realistic ticket scan structure simulating the OCR output
      const simulation = {
        storeName: "Carrefour Market",
        date: new Date().toISOString().split("T")[0],
        totalAmount: 34.60,
        lines: [
          {
            id: "line_sim_1",
            name: "Lait Demi-Écrémé x6",
            brand: "Lactel",
            quantity: 1,
            unitPrice: 6.60,
            totalPrice: 6.60,
            categorySuggested: "Boissons",
            isNew: false,
            matchedBarcode: "3228020100012"
          },
          {
            id: "line_sim_2",
            name: "Pâte à Tartiner 400g",
            brand: "Nutella",
            quantity: 1,
            unitPrice: 4.50,
            totalPrice: 4.50,
            categorySuggested: "Alimentaire",
            isNew: false,
            matchedBarcode: "3017640425006"
          },
          {
            id: "line_sim_3",
            name: "Pommes Gala Sac 1.5kg",
            brand: "Vergers de France",
            quantity: 1,
            unitPrice: 2.99,
            totalPrice: 2.99,
            categorySuggested: "Alimentaire",
            isNew: true
          },
          {
            id: "line_sim_4",
            name: "Dentifrice Triple Action",
            brand: "Colgate",
            quantity: 2,
            unitPrice: 2.10,
            totalPrice: 4.20,
            categorySuggested: "Hygiène",
            isNew: false,
            matchedBarcode: "3116000008713"
          },
          {
            id: "line_sim_5",
            name: "Lessive Alpine Senteur",
            brand: "Ariel",
            quantity: 1,
            unitPrice: 12.99,
            totalPrice: 12.99,
            categorySuggested: "Entretien",
            isNew: false,
            matchedBarcode: "3011003422039"
          },
          {
            id: "line_sim_6",
            name: "Baguette de Campagne",
            brand: "Carrefour",
            quantity: 3,
            unitPrice: 1.10,
            totalPrice: 3.30,
            categorySuggested: "Alimentaire",
            isNew: true
          }
        ],
        simulated: true,
        message: "Simulation d'OCR intelligente (Clé API non configurée). Installez une clé API Gemini pour tester le vrai OCR de vos tickets en temps réel."
      };
      return res.json(simulation);
    }, 1200);
    return;
  }

  try {
    const rawBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const systemPrompt = `Tu es une IA experte qui analyse des images de tickets de caisse de supermarchés français.
Analyse attentivement cette image de ticket de caisse et extrais-en :
1. Le nom de l'enseigne/magasin (e.g. Leclerc, Carrefour, Super U, Lidl, Auchan). Sois concis.
2. La date du ticket au format YYYY-MM-DD. Si tu ne la trouves pas, utilise la date d'aujourd'hui.
3. Le montant total du ticket de caisse.
4. Les lignes d'articles achetés. Pour chaque article :
   - Extrais le nom de l'article de façon propre (supprime les codes internes ou abréviations étranges si possible).
   - Identifie la Marque du produit si elle est lisible dans l'intitulé (ex: Nutella, Lactel, Panzani, Colgate, Ariel, Cristaline).
   - Détermine la quantité achetée (souvent 1, ou plus si indiqué par x2, x3 ou une ligne multiplicatrice).
   - Détermine le prix unitaire en Euros (€).
   - Calcule ou extrais le prix total pour cette ligne.
   - Suggère et associe l'un de ces 8 types de catégories exacts suivants : "Alimentaire", "Boissons", "Hygiène", "Santé", "Entretien", "Bricolage", "Animalerie", "Autres".
      - Boissons : Eau, jus de fruits, soda, lait, bières, vins, alcools.
      - Alimentaire : Fruits, légumes, pâtes, riz, biscuits, viande, poisson, épicerie.
      - Hygiène : Gel douche, shampooing, dentifrice, déodorant, brosses à dents, protections.
      - Santé : Pansements, comprimés, huiles essentielles, pharmacie.
      - Entretien : Lessive, liquide vaisselle, éponges, sacs poubelles, nettoyant sol.
      - Bricolage : Piles, ampoules, adhésif, outils.
      - Animalerie : Croquettes, litière, pâtée pour chat/chien.
      - Autres : Tout ce qui ne rentre pas ailleurs (vêtements, multimédia, bazar).

Retourne absolument les données selon le format structuré JSON spécifié par le schéma. Ne mets aucune phrase d'introduction ni d'explication.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: mimeType || "image/jpeg",
            data: rawBase64,
          },
        },
        { text: systemPrompt },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            storeName: {
              type: Type.STRING,
              description: "Nom de l'enseigne ou du magasin de courses.",
            },
            date: {
              type: Type.STRING,
              description: "Date d'achat au format YYYY-MM-DD.",
            },
            totalAmount: {
              type: Type.NUMBER,
              description: "Montant total du ticket de caisse en Euros.",
            },
            lines: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: {
                    type: Type.STRING,
                    description: "Nom nettoyé et lisible du produit.",
                  },
                  brand: {
                    type: Type.STRING,
                    description: "Marque identifiée du produit (ex: Panzani, Ariel) ou chaîne vide.",
                  },
                  quantity: {
                    type: Type.INTEGER,
                    description: "Quantité d'articles achetés.",
                  },
                  unitPrice: {
                    type: Type.NUMBER,
                    description: "Prix unitaire de l'article en Euros.",
                  },
                  totalPrice: {
                    type: Type.NUMBER,
                    description: "Prix total payé pour cette ligne en Euros.",
                  },
                  categorySuggested: {
                    type: Type.STRING,
                    description: "La catégorie. Doit être l'un de : Alimentaire, Boissons, Hygiène, Santé, Entretien, Bricolage, Animalerie, Autres.",
                  },
                },
                required: ["name", "quantity", "unitPrice", "totalPrice", "categorySuggested"],
              },
            },
          },
          required: ["storeName", "date", "totalAmount", "lines"],
        },
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json({ ...parsedData, simulated: false });
  } catch (error: any) {
    console.error("Erreur d'analyse ticket de caisse via Gemini:", error);
    return res.status(500).json({
      error: "Impossible d'analyser le ticket avec l'IA. Veuillez réessayer.",
      details: error.message,
    });
  }
});


// 2. API: Smart Advice, Explanations and AI shopping forecasts
app.post("/api/ai-suggestions", async (req, res) => {
  const { products, shoppingList } = req.body;

  const ai = getAIClient();

  if (!ai) {
    // Return mock AI suggestions if API key is not configured
    setTimeout(() => {
      const simulatedAdvice = {
        shoppingSuggestions: [
          {
            name: "Eau Source Cristaline",
            category: "Boissons",
            reason: "Tu consommes beaucoup d'eau et ton stock baisse vite.",
          },
          {
            name: "Oeufs plein air x12",
            category: "Alimentaire",
            reason: "Habitude d'achat détectée : aucun achat d'œufs enregistré depuis 15 jours.",
          }
        ],
        insights: [
          "Inflation détectée : Le prix de ton Lait Demi-Écrémé a augmenté de 12% ces 3 derniers mois (de 1.05€ à 1.18€ chez Auchan). Privilégie Leclerc où il reste stable à 1.10€.",
          "Anti-gaspillage : Tes Pâtes Coquillettes (3 paquets) expirent dans seulement 5 jours. Intègre-les dans tes menus cette semaine !",
          "Alerte Stock : Ta Lessive Alpine Ariel est complètement épuisée. Elle a été ajoutée automatiquement à ta liste d'achats suggérés."
        ],
        recipeWidget: [
          {
            title: "Gratin de Coquillettes Express",
            ingredients: "Pâtes Coquillettes, un reste de fromage et lait.",
            benefit: "Permet de consommer ton stock de Pâtes Coquillettes avant expiration !"
          }
        ],
        simulated: true
      };
      return res.json(simulatedAdvice);
    }, 1000);
    return;
  }

  try {
    const productsCondensed = (products || []).map((p: any) => ({
      name: p.name,
      brand: p.brand,
      category: p.category,
      quantity: p.quantity,
      expiryDate: p.expiryDate,
      priceHistory: p.priceHistory,
    }));

    const systemPrompt = `Tu es l'IA cuisinière et conseillère budgétaire de l'application 'Scan Tes Courses'.
Tu as accès aux produits en stock chez l'utilisateur et à ses habitudes d'achats.
Fournis des conseils d'achat intelligents entièrement personnalisés.
Génère une réponse sous format JSON strict contenant :
1. "shoppingSuggestions": Un tableau d'articles intelligents suggérés à ajouter à la liste de courses. Chaque élément doit avoir "name", "category" (parmi Alimentaire, Boissons, Hygiène, Santé, Entretien, Bricolage, Animalerie, Autres), et "reason" (explication de pourquoi tu le suggères).
2. "insights": Un tableau de 2 à 4 alertes textuelles en français de type budgétaire, anti-gaspillage, ou variations de prix (ex: hausse de prix décelée entre les magasins).
3. "recipeWidget": Un tableau de 1 à 2 idées de repas rapides basées PRIORITAIREMENT sur les produits qui vont bientôt périmer dans leur stock. Chaque élément contient "title", "ingredients" et "benefit".

Ne mets rien en dehors du JSON.`;

    const instructions = `Voici les données actuelles de l'utilisateur :
Produits en Stock: ${JSON.stringify(productsCondensed)}
Composition actuelle de la liste de courses: ${JSON.stringify(shoppingList || [])}

Génère les insights et suggestions adaptées.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { text: systemPrompt },
        { text: instructions },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            shoppingSuggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  category: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
                required: ["name", "category", "reason"],
              },
            },
            insights: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            recipeWidget: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  ingredients: { type: Type.STRING },
                  benefit: { type: Type.STRING },
                },
                required: ["title", "ingredients", "benefit"],
              },
            },
          },
          required: ["shoppingSuggestions", "insights", "recipeWidget"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json({ ...parsed, simulated: false });
  } catch (error: any) {
    console.error("Erreur de génération IA des conseils:", error);
    return res.status(500).json({ error: "Erreur lors de la génération de conseils IA" });
  }
});


// Serve static assets / handle Vite integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Dev: Mount Vite as middleware (HMR disabled in AI Studio iframe environment)
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });

    // Vite 6 still injects transport.connect() in /@vite/client even with hmr: false,
    // which causes "WebSocket closed without opened" behind reverse proxies.
    app.get("/@vite/client", async (req, res, next) => {
      try {
        const result = await vite.transformRequest("/@vite/client");
        if (!result) return next();
        const patchedCode = result.code.replace(
          /transport\.connect\s*\(\s*createHMRHandler\s*\(\s*handleMessage\s*\)\s*\)\s*;?/g,
          "/* HMR WebSocket disabled */"
        );
        res.setHeader("Content-Type", "application/javascript");
        res.send(patchedCode);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    // Production: Serve static built files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Scan Tes Courses Server] running on http://localhost:${PORT}`);
  });
}

startServer();
