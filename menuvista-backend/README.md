# MenuVista - Smart Menu Setup (Backend NestJS)

MenuVista est une solution complète de digitalisation de menus de restaurants à partir d'images papier (Upload, OCR Tesseract, Structuration IA OpenAI/Gemini & Persistance PostgreSQL).

## Stack & Versions de l'environnement

- **Node.js** : `v24.18.0`
- **NPM** : `12.0.1`
- **Framework Backend** : NestJS (v11) avec TypeScript
- **PostgreSQL** : `15.18` (Conteneur Docker `postgres:15.18`)
- **Redis** : `7.4.9` (Conteneur Docker `redis:7.4.9`)
- **Moteur OCR Local** : Tesseract.js trilingue (`fra`, `ara`, `eng`)
- **Moteur IA Multimodal** : OpenAI (`gpt-4o-mini`) / Google Gemini (`gemini-2.5-flash`) avec validation Zod
- **Docker Compose** : `v5.2.0`

---

## Architecture & Endpoints des Sprints

### Sprint 1 : Upload & OCR (S1-01 $\rightarrow$ S1-05)

#### 1. Upload d'un menu
- **Endpoint** : `POST /api/v1/menus/upload`
- **Format** : `multipart/form-data`
- **Champ** : `file` (Image JPG/PNG, taille < 5 Mo)
- **Réponse HTTP (201 Created)** :
```json
{
  "jobId": "123e4567-e89b-12d3-a456-426614174000",
  "statut": "en_cours",
  "message": "Upload reçu, traitement en cours"
}
```

#### 2. Suivi de statut & résultat OCR
- **Endpoint** : `GET /api/v1/menus/jobs/:jobId`
- **Statuts possibles** : `recu` $\rightarrow$ `ocr_en_cours` $\rightarrow$ `ocr_termine` / `termine` (ou `echec`)
- **Réponse HTTP (200 OK)** :
```json
{
  "jobId": "123e4567-e89b-12d3-a456-426614174000",
  "menuId": "987e6543-e89b-12d3-a456-426614174111",
  "statut": "termine",
  "ocr_raw_text": "ENTREES\nSalade César - 12€\nESCALOPE MILANAISE - 18€",
  "error_message": null,
  "created_at": "2026-07-21T22:00:00.000Z",
  "updated_at": "2026-07-21T22:00:05.000Z"
}
```

---

### Sprint 2 : Structuration & Persistance BDD (S2-01 $\rightarrow$ S2-04)

#### 3. Aperçu du Menu Structuré
- **Endpoint** : `GET /api/v1/menus/:id/preview`
- **Réponse HTTP (200 OK)** :
```json
{
  "id": "987e6543-e89b-12d3-a456-426614174111",
  "nom": "Menu du jour",
  "devise": "DH",
  "statut": "STRUCTURED",
  "categories": [
    {
      "id": "cat-001",
      "nom": "ENTREES",
      "ordre": 0,
      "plats": [
        {
          "id": "plat-001",
          "nom": "Salade César",
          "prix": 12.00,
          "allergenes": [],
          "tags": []
        }
      ]
    }
  ]
}
```

---

## Démarrage Rapide

### 1. Démarrer toute l'infrastructure via Docker Compose (PostgreSQL, Redis, NestJS API)
```bash
docker-compose up -d --build
```

### 2. Variables d'environnement (`.env`)
```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=menuvista
DB_PASSWORD=menuvista123
DB_NAME=menuvista_db
REDIS_HOST=localhost
REDIS_PORT=6379

# Fournisseur LLM (openai | gemini | mock)
LLM_PROVIDER=openai
OPENAI_API_KEY=votre_cle_openai_ici
OPENAI_MODEL=gpt-4o-mini

# Google Gemini (Alternative)
GEMINI_API_KEY=votre_cle_gemini_ici
GEMINI_MODEL=gemini-2.5-flash
```

### 3. Démarrage en Mode Développement Local
```bash
npm install
npm run start:dev
```

---

## Tests & Validation

```bash
# Lancer l'intégralité des 35 tests unitaires Jest
npm run test

# Compiler le bundle de production TypeScript
npm run build
```

---

## Collection Postman

Une collection Postman pré-configurée couvrant les Sprints 1 et 2 est disponible dans [docs/postman_collection.json](file:///c:/Users/zouba/Documents/menuvista%20-%20Copie/menuvista-backend/docs/postman_collection.json).
