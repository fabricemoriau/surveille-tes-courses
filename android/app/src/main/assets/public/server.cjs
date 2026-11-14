var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_dotenv = __toESM(require("dotenv"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = 3e3;
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const allowedOrigins = [
    "capacitor://localhost",
    "http://localhost",
    "https://localhost",
    "http://localhost:3000"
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
app.use(import_express.default.json({ limit: "15mb" }));
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "scan-tes-courses", timestamp: (/* @__PURE__ */ new Date()).toISOString() });
});
var aiClient = null;
var API_KEY = process.env.GEMINI_API_KEY || "";
function getAIClient() {
  if (!aiClient && API_KEY && API_KEY !== "MY_GEMINI_API_KEY") {
    try {
      aiClient = new import_genai.GoogleGenAI({
        apiKey: API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });
    } catch (e) {
      console.error("Erreur lors de l'initialisation du client Gemini:", e);
    }
  }
  return aiClient;
}
app.post("/api/scan-receipt", async (req, res) => {
  const { imageBase64, mimeType } = req.body;
  if (!imageBase64) {
    return res.status(400).json({ error: "L'image en base64 est requise." });
  }
  const ai = getAIClient();
  if (!ai) {
    console.warn("Pas de cl\xE9 API Gemini ou cl\xE9 par d\xE9faut d\xE9tect\xE9e. Lancement d'une simulation OCR.");
    setTimeout(() => {
      const simulation = {
        storeName: "Carrefour Market",
        date: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
        totalAmount: 34.6,
        lines: [
          {
            id: "line_sim_1",
            name: "Lait Demi-\xC9cr\xE9m\xE9 x6",
            brand: "Lactel",
            quantity: 1,
            unitPrice: 6.6,
            totalPrice: 6.6,
            categorySuggested: "Boissons",
            isNew: false,
            matchedBarcode: "3228020100012"
          },
          {
            id: "line_sim_2",
            name: "P\xE2te \xE0 Tartiner 400g",
            brand: "Nutella",
            quantity: 1,
            unitPrice: 4.5,
            totalPrice: 4.5,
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
            unitPrice: 2.1,
            totalPrice: 4.2,
            categorySuggested: "Hygi\xE8ne",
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
            unitPrice: 1.1,
            totalPrice: 3.3,
            categorySuggested: "Alimentaire",
            isNew: true
          }
        ],
        simulated: true,
        message: "Simulation d'OCR intelligente (Cl\xE9 API non configur\xE9e). Installez une cl\xE9 API Gemini pour tester le vrai OCR de vos tickets en temps r\xE9el."
      };
      return res.json(simulation);
    }, 1200);
    return;
  }
  try {
    const rawBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");
    const systemPrompt = `Tu es une IA experte qui analyse des images de tickets de caisse de supermarch\xE9s fran\xE7ais.
Analyse attentivement cette image de ticket de caisse et extrais-en :
1. Le nom de l'enseigne/magasin (e.g. Leclerc, Carrefour, Super U, Lidl, Auchan). Sois concis.
2. La date du ticket au format YYYY-MM-DD. Si tu ne la trouves pas, utilise la date d'aujourd'hui.
3. Le montant total du ticket de caisse.
4. Les lignes d'articles achet\xE9s. Pour chaque article :
   - Extrais le nom de l'article de fa\xE7on propre (supprime les codes internes ou abr\xE9viations \xE9tranges si possible).
   - Identifie la Marque du produit si elle est lisible dans l'intitul\xE9 (ex: Nutella, Lactel, Panzani, Colgate, Ariel, Cristaline).
   - D\xE9termine la quantit\xE9 achet\xE9e (souvent 1, ou plus si indiqu\xE9 par x2, x3 ou une ligne multiplicatrice).
   - D\xE9termine le prix unitaire en Euros (\u20AC).
   - Calcule ou extrais le prix total pour cette ligne.
   - Sugg\xE8re et associe l'un de ces 8 types de cat\xE9gories exacts suivants : "Alimentaire", "Boissons", "Hygi\xE8ne", "Sant\xE9", "Entretien", "Bricolage", "Animalerie", "Autres".
      - Boissons : Eau, jus de fruits, soda, lait, bi\xE8res, vins, alcools.
      - Alimentaire : Fruits, l\xE9gumes, p\xE2tes, riz, biscuits, viande, poisson, \xE9picerie.
      - Hygi\xE8ne : Gel douche, shampooing, dentifrice, d\xE9odorant, brosses \xE0 dents, protections.
      - Sant\xE9 : Pansements, comprim\xE9s, huiles essentielles, pharmacie.
      - Entretien : Lessive, liquide vaisselle, \xE9ponges, sacs poubelles, nettoyant sol.
      - Bricolage : Piles, ampoules, adh\xE9sif, outils.
      - Animalerie : Croquettes, liti\xE8re, p\xE2t\xE9e pour chat/chien.
      - Autres : Tout ce qui ne rentre pas ailleurs (v\xEAtements, multim\xE9dia, bazar).

Retourne absolument les donn\xE9es selon le format structur\xE9 JSON sp\xE9cifi\xE9 par le sch\xE9ma. Ne mets aucune phrase d'introduction ni d'explication.`;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: mimeType || "image/jpeg",
            data: rawBase64
          }
        },
        { text: systemPrompt }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: import_genai.Type.OBJECT,
          properties: {
            storeName: {
              type: import_genai.Type.STRING,
              description: "Nom de l'enseigne ou du magasin de courses."
            },
            date: {
              type: import_genai.Type.STRING,
              description: "Date d'achat au format YYYY-MM-DD."
            },
            totalAmount: {
              type: import_genai.Type.NUMBER,
              description: "Montant total du ticket de caisse en Euros."
            },
            lines: {
              type: import_genai.Type.ARRAY,
              items: {
                type: import_genai.Type.OBJECT,
                properties: {
                  name: {
                    type: import_genai.Type.STRING,
                    description: "Nom nettoy\xE9 et lisible du produit."
                  },
                  brand: {
                    type: import_genai.Type.STRING,
                    description: "Marque identifi\xE9e du produit (ex: Panzani, Ariel) ou cha\xEEne vide."
                  },
                  quantity: {
                    type: import_genai.Type.INTEGER,
                    description: "Quantit\xE9 d'articles achet\xE9s."
                  },
                  unitPrice: {
                    type: import_genai.Type.NUMBER,
                    description: "Prix unitaire de l'article en Euros."
                  },
                  totalPrice: {
                    type: import_genai.Type.NUMBER,
                    description: "Prix total pay\xE9 pour cette ligne en Euros."
                  },
                  categorySuggested: {
                    type: import_genai.Type.STRING,
                    description: "La cat\xE9gorie. Doit \xEAtre l'un de : Alimentaire, Boissons, Hygi\xE8ne, Sant\xE9, Entretien, Bricolage, Animalerie, Autres."
                  }
                },
                required: ["name", "quantity", "unitPrice", "totalPrice", "categorySuggested"]
              }
            }
          },
          required: ["storeName", "date", "totalAmount", "lines"]
        }
      }
    });
    const parsedData = JSON.parse(response.text || "{}");
    return res.json({ ...parsedData, simulated: false });
  } catch (error) {
    console.error("Erreur d'analyse ticket de caisse via Gemini:", error);
    return res.status(500).json({
      error: "Impossible d'analyser le ticket avec l'IA. Veuillez r\xE9essayer.",
      details: error.message
    });
  }
});
app.post("/api/ai-suggestions", async (req, res) => {
  const { products, shoppingList } = req.body;
  const ai = getAIClient();
  if (!ai) {
    setTimeout(() => {
      const simulatedAdvice = {
        shoppingSuggestions: [
          {
            name: "Eau Source Cristaline",
            category: "Boissons",
            reason: "Tu consommes beaucoup d'eau et ton stock baisse vite."
          },
          {
            name: "Oeufs plein air x12",
            category: "Alimentaire",
            reason: "Habitude d'achat d\xE9tect\xE9e : aucun achat d'\u0153ufs enregistr\xE9 depuis 15 jours."
          }
        ],
        insights: [
          "Inflation d\xE9tect\xE9e : Le prix de ton Lait Demi-\xC9cr\xE9m\xE9 a augment\xE9 de 12% ces 3 derniers mois (de 1.05\u20AC \xE0 1.18\u20AC chez Auchan). Privil\xE9gie Leclerc o\xF9 il reste stable \xE0 1.10\u20AC.",
          "Anti-gaspillage : Tes P\xE2tes Coquillettes (3 paquets) expirent dans seulement 5 jours. Int\xE8gre-les dans tes menus cette semaine !",
          "Alerte Stock : Ta Lessive Alpine Ariel est compl\xE8tement \xE9puis\xE9e. Elle a \xE9t\xE9 ajout\xE9e automatiquement \xE0 ta liste d'achats sugg\xE9r\xE9s."
        ],
        recipeWidget: [
          {
            title: "Gratin de Coquillettes Express",
            ingredients: "P\xE2tes Coquillettes, un reste de fromage et lait.",
            benefit: "Permet de consommer ton stock de P\xE2tes Coquillettes avant expiration !"
          }
        ],
        simulated: true
      };
      return res.json(simulatedAdvice);
    }, 1e3);
    return;
  }
  try {
    const productsCondensed = (products || []).map((p) => ({
      name: p.name,
      brand: p.brand,
      category: p.category,
      quantity: p.quantity,
      expiryDate: p.expiryDate,
      priceHistory: p.priceHistory
    }));
    const systemPrompt = `Tu es l'IA cuisini\xE8re et conseill\xE8re budg\xE9taire de l'application 'Scan Tes Courses'.
Tu as acc\xE8s aux produits en stock chez l'utilisateur et \xE0 ses habitudes d'achats.
Fournis des conseils d'achat intelligents enti\xE8rement personnalis\xE9s.
G\xE9n\xE8re une r\xE9ponse sous format JSON strict contenant :
1. "shoppingSuggestions": Un tableau d'articles intelligents sugg\xE9r\xE9s \xE0 ajouter \xE0 la liste de courses. Chaque \xE9l\xE9ment doit avoir "name", "category" (parmi Alimentaire, Boissons, Hygi\xE8ne, Sant\xE9, Entretien, Bricolage, Animalerie, Autres), et "reason" (explication de pourquoi tu le sugg\xE8res).
2. "insights": Un tableau de 2 \xE0 4 alertes textuelles en fran\xE7ais de type budg\xE9taire, anti-gaspillage, ou variations de prix (ex: hausse de prix d\xE9cel\xE9e entre les magasins).
3. "recipeWidget": Un tableau de 1 \xE0 2 id\xE9es de repas rapides bas\xE9es PRIORITAIREMENT sur les produits qui vont bient\xF4t p\xE9rimer dans leur stock. Chaque \xE9l\xE9ment contient "title", "ingredients" et "benefit".

Ne mets rien en dehors du JSON.`;
    const instructions = `Voici les donn\xE9es actuelles de l'utilisateur :
Produits en Stock: ${JSON.stringify(productsCondensed)}
Composition actuelle de la liste de courses: ${JSON.stringify(shoppingList || [])}

G\xE9n\xE8re les insights et suggestions adapt\xE9es.`;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { text: systemPrompt },
        { text: instructions }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: import_genai.Type.OBJECT,
          properties: {
            shoppingSuggestions: {
              type: import_genai.Type.ARRAY,
              items: {
                type: import_genai.Type.OBJECT,
                properties: {
                  name: { type: import_genai.Type.STRING },
                  category: { type: import_genai.Type.STRING },
                  reason: { type: import_genai.Type.STRING }
                },
                required: ["name", "category", "reason"]
              }
            },
            insights: {
              type: import_genai.Type.ARRAY,
              items: { type: import_genai.Type.STRING }
            },
            recipeWidget: {
              type: import_genai.Type.ARRAY,
              items: {
                type: import_genai.Type.OBJECT,
                properties: {
                  title: { type: import_genai.Type.STRING },
                  ingredients: { type: import_genai.Type.STRING },
                  benefit: { type: import_genai.Type.STRING }
                },
                required: ["title", "ingredients", "benefit"]
              }
            }
          },
          required: ["shoppingSuggestions", "insights", "recipeWidget"]
        }
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    return res.json({ ...parsed, simulated: false });
  } catch (error) {
    console.error("Erreur de g\xE9n\xE9ration IA des conseils:", error);
    return res.status(500).json({ error: "Erreur lors de la g\xE9n\xE9ration de conseils IA" });
  }
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Scan Tes Courses Server] running on http://localhost:${PORT}`);
  });
}
startServer();
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
//# sourceMappingURL=server.cjs.map
