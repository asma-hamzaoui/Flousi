# Flousi - Dashboard Finances Personnelles

Un dashboard moderne et intuitif pour gérer vos finances personnelles avec une interface utilisateur élégante et des visualisations de données avancées.

## 🎯 Fonctionnalités

### 📊 Vue d'ensemble des finances
- **Revenus du mois** : Affichage du total des entrées avec évolution
- **Dépenses du mois** : Suivi des sorties avec indicateurs de tendance
- **Épargne** : Montant épargné avec pourcentage d'évolution
- **Taux d'épargne** : Barre de progression visuelle

### 📈 Graphiques interactifs
- **Répartition des dépenses** : Graphique en camembert par catégorie
  - Alimentation, Logement, Transports, Loisirs, Santé, Autres
- **Évolution mensuelle** : Graphique linéaire revenus vs dépenses
  - Comparaison sur 12 mois
  - Indicateurs de tendance

### 🎯 Objectifs budgétaires
- **Suivi des objectifs** : Barres de progression pour chaque objectif
- **Exemples inclus** :
  - Économiser pour un voyage (€5,000)
  - Réduire les dépenses loisirs (-20%)
  - Créer un fonds d'urgence (€3,000)
- **Indicateurs visuels** : ✅ pour les objectifs atteints

### 💰 Investissements
- **Répartition des placements** :
  - Livret A (Épargne)
  - PEA (Actions)
  - Crypto (Risqué)
  - Assurance Vie (Long terme)
- **Chips colorés** pour catégoriser les investissements

## 🛠️ Technologies utilisées

- **Angular 20** : Framework principal
- **Angular Material** : Composants UI modernes
- **Chart.js** : Graphiques interactifs
- **ng2-charts** : Intégration Chart.js avec Angular
- **CSS Grid & Flexbox** : Layout responsive
- **CSS Variables** : Thème personnalisable

## 🚀 Installation et démarrage

### Prérequis
- Node.js (version 18 ou supérieure)
- npm ou yarn

### Installation
```bash
# Cloner le projet
git clone [url-du-repo]
cd Flousi

# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm start
```

L'application sera accessible à l'adresse : `http://localhost:4200`

### Build de production
```bash
npm run build
```

## 🎨 Design et UX

### Interface moderne
- **Design glassmorphism** : Effet de verre avec flou
- **Gradient de fond** : Dégradé violet-bleu
- **Animations fluides** : Transitions et hover effects
- **Responsive design** : Adapté mobile, tablette et desktop

### Couleurs et thème
- **Primaire** : Bleu Material Design (#1976d2)
- **Accent** : Rose (#ff4081)
- **Succès** : Vert (#4caf50)
- **Danger** : Rouge (#f44336)
- **Warning** : Orange (#ff9800)

### Composants visuels
- **Cartes avec ombres** : Effet de profondeur
- **Progress bars** : Indicateurs de progression
- **Chips colorés** : Catégorisation des investissements
- **Graphiques interactifs** : Tooltips et légendes

## 📱 Responsive Design

Le dashboard s'adapte automatiquement à différentes tailles d'écran :

- **Desktop** : Layout en grille avec 4 colonnes
- **Tablette** : Réduction à 2 colonnes
- **Mobile** : Layout en une colonne avec navigation optimisée

## 🔧 Personnalisation

### Modifier les données
Les données sont définies dans `src/app/app.ts` :
- `expensesChartData` : Données du graphique des dépenses
- `monthlyChartData` : Données de l'évolution mensuelle
- `expensesChartOptions` : Configuration des graphiques

### Changer les couleurs
Modifiez les variables CSS dans `src/app/app.css` :
```css
:root {
  --primary-color: #1976d2;
  --accent-color: #ff4081;
  --success-color: #4caf50;
  --danger-color: #f44336;
}
```

## 📊 Structure des données

### Exemple de données de dépenses
```typescript
{
  labels: ['Alimentation', 'Logement', 'Transports', 'Loisirs', 'Santé', 'Autres'],
  data: [450, 1200, 300, 400, 150, 300]
}
```

### Exemple d'objectifs
```typescript
{
  name: 'Économiser pour un voyage',
  target: 5000,
  current: 3200,
  percentage: 64
}
```

## 🎯 Roadmap

### Fonctionnalités futures
- [ ] Ajout/modification d'objectifs
- [ ] Import de données bancaires
- [ ] Notifications et alertes
- [ ] Export des données
- [ ] Mode sombre
- [ ] Plus de types de graphiques
- [ ] Intégration API bancaires

### Améliorations techniques
- [ ] Tests unitaires
- [ ] Tests d'intégration
- [ ] Optimisation des performances
- [ ] PWA (Progressive Web App)
- [ ] Service Worker pour le cache

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :
1. Fork le projet
2. Créer une branche feature
3. Commiter vos changements
4. Pousser vers la branche
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🙏 Remerciements

- Angular Team pour le framework
- Material Design pour les composants UI
- Chart.js pour les graphiques
- La communauté open source

---

**Flousi** - Votre compagnon pour une gestion financière intelligente 💰✨
