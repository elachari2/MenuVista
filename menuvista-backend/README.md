# MenuVista - Smart Menu Setup (Backend)

MenuVista est une solution complète de digitalisation de menus de restaurants à partir d'images papier.

## Stack & Versions de l'environnement

- **Node.js** : `v24.18.0`
- **NPM** : `12.0.1`
- **NestJS CLI** : `11.0.24`
- **PostgreSQL** : `15.18` (Conteneur Docker `postgres:15.18`)
- **Redis** : `7.4.9` (Conteneur Docker `redis:7.4.9`)
- **Docker Engine** : `29.6.1`
- **Docker Compose** : `v5.2.0`

---

## Sprint 1 : Upload & OCR

### Spécifications & Endpoints

#### 1. Upload d'un menu
- **Endpoint** : `POST /api/v1/menus/upload`
- **Format** : `multipart/form-data`
- **Champ** : `file` (Image JPG/PNG, taille < 5 Mo)
- **Réponse HTTP (201 Created)** :
```json
{
  "jobId": "123e4567-e89b-12d3-a456-426614174000",
  "statut": "en_cours",
  "message": "Upload réussi, traitement OCR en cours"
}
```

#### 2. Suivi de statut & résultat OCR
- **Endpoint** : `GET /api/v1/menus/jobs/:jobId`
- **Réponse HTTP (200 OK)** :
```json
{
  "jobId": "123e4567-e89b-12d3-a456-426614174000",
  "statut": "termine",
  "ocr_raw_text": "ENTREES\nSalade César - 12€\nESCALOPE MILANAISE - 18€",
  "error_message": null,
  "created_at": "2026-07-21T22:00:00.000Z",
  "updated_at": "2026-07-21T22:00:05.000Z"
}
```

---

## Démarrage Rapide

### 1. Démarrer les services Docker (PostgreSQL & Redis)
```bash
docker-compose up -d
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
```

### 3. Démarrer l'application NestJS
```bash
npm install
npm run start:dev
```

---

## Tests & Validation

```bash
# Tests unitaires Jest
npm run test

# Compilation du projet
npm run build
```

---

## Collection Postman

Une collection Postman pré-configurée est disponible dans `docs/postman_collection.json`.
