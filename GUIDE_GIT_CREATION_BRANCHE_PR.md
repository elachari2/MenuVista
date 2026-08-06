# 🚀 Guide Git : Créer une branche et intégrer son travail sur un projet GitHub d'Entreprise

Ce guide détaille **étape par étape** comment partir d'un projet initial d'entreprise hébergé sur GitHub, créer sa propre branche de fonctionnalité, y ajouter son travail et créer une **Pull Request (PR)** pour faire valider et intégrer son code.

---

## 📋 Résumé des Étapes
1. **Cloner / Récupérer** le dépôt distant de l'entreprise.
2. **Se synchroniser** sur la branche principale (`main` ou `develop`).
3. **Créer une branche dédiée** pour sa fonctionnalité (`feature/...`).
4. **Intégrer et valider** son code (Commits).
5. **Envoyer (Push)** la branche vers GitHub.
6. **Créer une Pull Request (PR)** pour révision et fusion.

---

## 🛠️ Étape 1 : Cloner le dépôt d'entreprise (si ce n'est pas encore fait)

Ouvrez votre terminal et récupérez le projet depuis GitHub :

```bash
git clone https://github.com/NOM_ORGANISATION/NOM_DU_REPO.git
cd NOM_DU_REPO
```

---

## 🔄 Étape 2 : Se mettre à jour sur la branche principale

Avant de créer votre branche, assurez-vous d'avoir la toute dernière version du code de l'équipe :

```bash
# 1. Se positionner sur la branche principale (main ou develop selon l'entreprise)
git checkout main

# 2. Récupérer les dernières mises à jour distantes
git pull origin main
```

> 💡 *Note : Si votre entreprise utilise `develop` au lieu de `main`, remplacez `main` par `develop`.*

---

## 🌿 Étape 3 : Créer et basculer sur sa propre branche

Créez une branche avec un nom clair décrivant le travail ajouté (ex: `feature/nom-de-fonctionnalite` ou `feature/menu-ocr-extraction`) :

```bash
# Créer et basculer sur la nouvelle branche
git checkout -b feature/menu-ocr-extraction
```

Pour vérifier que vous êtes bien sur votre nouvelle branche :
```bash
git branch
```
*(Le symbole `*` ou la couleur verte doit être sur votre nouvelle branche).*

---

## 📁 Étape 4 : Copier son travail et effectuer des Commits

1. Copiez vos fichiers / dossiers développés dans le répertoire du projet.
2. Vérifiez l'état des fichiers modifiés et ajoutés :
```bash
git status
```
3. Ajoutez les fichiers au suivi Git (Staging) :
```bash
git add .
```
4. Effectuez un commit avec un message clair (Convention entreprise recommandée) :
```bash
git commit -m "feat(ocr): ajout du pipeline d'extraction OCR et structuration IA Gemini"
```

---

## 📤 Étape 5 : Publier la branche sur GitHub

Envoyez votre branche locale vers le dépôt distant GitHub de l'entreprise :

```bash
git push -u origin feature/menu-ocr-extraction
```

L'option `-u` (ou `--set-upstream`) permet de lier votre branche locale à la branche distante sur GitHub pour les prochains `git push`.

---

## 🔀 Étape 6 : Créer la Pull Request (PR) sur GitHub

1. Rendez-vous sur la page Web du projet GitHub de l'entreprise.
2. Un bandeau jaune apparaît automatiquement : **"feature/menu-ocr-extraction had recent pushes"**.
3. Cliquez sur le bouton vert **"Compare & pull request"**.
4. Complétez la description de la PR :
   * **Titre** : `feat: Intégration du module d'extraction OCR & IA`
   * **Description** : Résumez les fonctionnalités ajoutées (API, composants Frontend, etc.).
5. Assignez un ou plusieurs **Reviewers** (collègues ou encadrant).
6. Cliquez sur **"Create pull request"**.

---

## ⚠️ Bonnes Pratiques en Entreprise (À vérifier absolument)

1. **Fichier `.gitignore`** : Vérifiez que les fichiers sensibles et lourds ne sont PAS envoyés sur GitHub (`node_modules/`, `.env`, `dist/`, `coverage/`).
2. **Messages de commit normés** :
   * `feat: ...` (Nouvelle fonctionnalité)
   * `fix: ...` (Correction de bug)
   * `docs: ...` (Documentation)
3. **Ne jamais commiter directement sur `main`** : Toujours passer par une branche `feature/` et une Pull Request.
