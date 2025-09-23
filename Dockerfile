# ---- Base Stage ----
FROM node:20-alpine AS base

# Définir le répertoire de travail
WORKDIR /usr/src/uty-api

# Copier uniquement les fichiers de dépendances
COPY package*.json ./

# ---- Dependencies Stage ----
FROM base AS dependencies

# Installer toutes les dépendances (dev + prod pour pouvoir builder)
RUN npm install

# ---- Build Stage ----
FROM base AS build

# Copier node_modules depuis l'étape dependencies
COPY --from=dependencies /usr/src/uty-api/node_modules ./node_modules

# Copier tout le code source
COPY . .

# Compiler le projet
RUN npm run build

# ---- Production Stage ----
FROM node:20-alpine AS production

WORKDIR /usr/src/uty-api

# Copier uniquement les dépendances de prod
COPY --from=dependencies /usr/src/uty-api/node_modules ./node_modules

# Copier le build final
COPY --from=build /usr/src/uty-api/dist ./dist

# Copier package.json (utile pour npm run start:prod)
COPY package*.json ./

COPY ecosystem.config.js .

# Exposer le port de l’API
EXPOSE 5000

# Lancer l’application
CMD ["npm", "run", "start"]
