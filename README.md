# Agafay Desert Experience - Application Full-Stack

Cette application est une refonte complète du site "Agafay Desert Experience" en une architecture full-stack, avec un backend Node.js/Express et un frontend React.

## Architecture du Projet

Le projet est divisé en deux parties principales :

-   **`backend/`**: Contient l'API RESTful développée avec Node.js et Express.
    -   **Base de données**: MongoDB avec Mongoose pour la modélisation des données.
    -   **Fonctionnalités**: Sert toutes les données dynamiques (expériences, galerie, avis), gère la soumission des formulaires de contact et de réservation, et envoie des notifications via Telegram.
    -   **Structure**: Modèles, Routes, Contrôleurs pour une organisation claire.

-   **`racine (frontend)`**: Contient l'application cliente développée avec React.
    -   **Données**: Ne contient plus de données en dur. Toutes les informations sont récupérées depuis l'API backend.
    -   **State Management**: Utilise l'API Context de React pour gérer l'état global (thème, langue).
    -   **Styling**: Tailwind CSS, configuré directement dans `index.html` pour la simplicité.
    -   **Dépendances**: Utilise un `importmap` pour charger les dépendances React depuis un CDN, ne nécessitant pas d'étape de build.

---

## Installation et Déploiement sur Ubuntu 22.04

Suivez ces étapes pour installer et lancer l'application sur un serveur Ubuntu 22.04.

### 1. Prérequis : Mettre à jour le système

```bash
sudo apt update
sudo apt upgrade -y
sudo apt install -y curl git
```

### 2. Installation de Node.js via NVM

Nous utilisons NVM (Node Version Manager) pour installer Node.js, ce qui est une bonne pratique.

```bash
# Télécharger et exécuter le script d'installation de NVM
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# Recharger la configuration du shell pour activer NVM
source ~/.bashrc

# Installer la dernière version LTS de Node.js
nvm install --lts

# Vérifier les installations
node -v  # Devrait afficher une version (ex: v20.11.0)
npm -v   # Devrait afficher une version (ex: 10.2.4)
```

### 3. Installation de MongoDB

Nous allons installer MongoDB Community Edition en suivant la procédure officielle.

```bash
# Importer la clé GPG publique de MongoDB
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
   sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg \
   --dearmor

# Créer un fichier de liste pour MongoDB
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Mettre à jour les paquets locaux
sudo apt update

# Installer MongoDB
sudo apt install -y mongodb-org

# Démarrer et activer le service MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Vérifier que le service fonctionne
sudo systemctl status mongod
```

### 4. Cloner le Projet

Clonez le code source de l'application.

```bash
# Remplacez <votre-repo-url> par l'URL de votre dépôt Git
git clone <votre-repo-url>
cd <nom-du-dossier-projet>
```

### 5. Configuration du Backend

```bash
# Naviguer dans le dossier backend
cd backend

# Copier le fichier d'environnement d'exemple
cp .env.example .env
```

Modifiez le fichier `.env` avec un éditeur de texte (ex: `nano .env`) et configurez vos variables, notamment `MONGO_URI`, `TELEGRAM_BOT_TOKEN`, et `TELEGRAM_CHAT_ID`.

### 6. Installation des Dépendances

```bash
# Depuis le dossier backend/
npm install
```
Le frontend n'a pas besoin d'un `npm install` car il utilise un `importmap`.

### 7. Peupler la Base de Données (Seeding)

Pour que l'application ait du contenu à afficher, vous devez exécuter le script de "seeding" qui remplira la base de données MongoDB avec les données initiales.

```bash
# Depuis le dossier backend/
# Pour importer les données :
node seeder.js -i

# Pour supprimer les données (si nécessaire) :
# node seeder.js -d
```

### 8. Lancer les Serveurs

Vous aurez besoin de deux terminaux distincts.

**Terminal 1 : Lancer le Backend**

```bash
# Depuis le dossier backend/
npm start
```
Le serveur backend démarrera, généralement sur le port 5000.

**Terminal 2 : Lancer le Frontend**

Le frontend est une application statique qui a besoin d'être servie par un serveur web. Nous utiliserons le paquet `serve`.

```bash
# Installer 'serve' globalement
npm install -g serve

# Depuis la racine du projet (pas le dossier backend/)
serve -s .
```
Le serveur frontend démarrera, généralement sur le port 3000.

### 9. Configuration du Pare-feu (Firewall)

Si vous utilisez UFW, ouvrez les ports nécessaires.

```bash
sudo ufw allow OpenSSH
sudo ufw allow 5000/tcp  # Port du backend
sudo ufw allow 3000/tcp  # Port du frontend
sudo ufw enable
```

Votre application est maintenant accessible à l'adresse `http://<votre_ip_serveur>:3000`.

---

## API Endpoints

- `GET /api/experiences`: Récupère toutes les expériences.
- `GET /api/experiences/:id`: Récupère une expérience par son ID.
- `GET /api/gallery-items`: Récupère tous les éléments de la galerie.
- `GET /api/reviews`: Récupère tous les avis.
- `POST /api/contact`: Soumet un message depuis le formulaire de contact.
- `POST /api/bookings`: Soumet une réservation.
