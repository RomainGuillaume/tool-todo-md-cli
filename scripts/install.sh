#!/usr/bin/env sh
# Helper script: installe les dépendances Node.js du projet
# À exécuter depuis la racine du repo : sh scripts/install.sh

echo "📦 Installation des dépendances Node.js..."
npm install

echo ""
echo "✅ Installation terminée."
echo ""
echo "Commandes disponibles :"
echo "  npm run dev     - Lancement en mode développement (tsx watch)"
echo "  npm run build   - Compilation TypeScript (tsc)"
echo "  npm run start   - Lancement du binaire compilé"
echo "  npm run lint    - Vérification ESLint"
echo "  npm run test    - Tests unitaires Vitest"
