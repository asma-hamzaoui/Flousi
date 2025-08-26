# Test de la fonctionnalité de demande d'argent

## Fonctionnalité implémentée

Quand un utilisateur demande l'envoi d'argent à un autre utilisateur, le système :

1. **Pour l'expéditeur (sender)** :
   - Envoie une notification de demande au destinataire
   - Aucune transaction n'est créée tant que le destinataire n'accepte pas

2. **Pour le destinataire (receiver)** :
   - Reçoit une notification avec les détails de la demande
   - Peut accepter ou refuser la demande
   - Si acceptée : les transactions sont créées automatiquement

## Comment tester

### 1. Créer deux comptes utilisateurs
- Créez un premier compte utilisateur (ex: user1@test.com)
- Créez un second compte utilisateur (ex: user2@test.com)

### 2. Configurer les budgets
- Connectez-vous avec le premier utilisateur
- Configurez un budget mensuel (ex: 3500€)
- Notez le montant initial des dépenses

### 3. Effectuer une demande d'argent
- Cliquez sur "Demander l'envoi d'argent" dans les actions rapides
- Entrez l'email du second utilisateur
- Entrez un montant (ex: 100€)
- Ajoutez un message optionnel
- Cliquez sur "Envoyer"

### 4. Vérifier les résultats
**Pour l'expéditeur :**
- Un message de confirmation indique que la demande a été envoyée
- Aucune transaction n'est créée tant que le destinataire n'accepte pas

**Pour le destinataire :**
- Se connecter avec le second compte
- Une icône de notification apparaît en haut à droite avec un badge rouge
- Cliquer sur l'icône pour voir la demande avec :
  - Nom et prénom de l'expéditeur
  - Montant demandé
  - Message optionnel
  - Boutons "Accepter" et "Refuser"

### 5. Accepter la demande
- Cliquer sur "Accepter" dans la notification
- Les transactions sont automatiquement créées :
  - Dépense pour l'expéditeur (transaction de type "expense" + dépense personnelle en catégorie "Autres")
  - Revenu pour le destinataire (ajouté aux revenus du mois)
- La notification disparaît de la liste
- **Le montant accepté s'ajoute automatiquement aux revenus du destinataire** dans le résumé mensuel
- **Le montant apparaît dans les dépenses par catégorie de l'expéditeur** (catégorie "Autres")
- **Pas de double comptage** : le calcul utilise seulement les dépenses personnelles

### 6. Refuser une demande
- Cliquer sur "Refuser" dans la notification
- La demande est marquée comme refusée
- Aucune transaction n'est créée
- La notification disparaît de la liste

## Points techniques

### Méthodes ajoutées/modifiées dans FinanceService :
- `sendMoney()` : Modifiée pour créer des notifications au lieu de transferts directs
- `acceptMoneyRequest()` : Gère l'acceptation et crée les transactions
- `declineMoneyRequest()` : Gère le refus des demandes

### Méthodes ajoutées/modifiées dans DashboardComponent :
- `updateMonthlySummaryWithTransactions()` : Nouvelle méthode qui inclut les revenus des transactions
- `loadUserData()` : Modifiée pour charger les transactions et inclure les revenus dans le calcul

### Interface utilisateur :
- Bouton "Demander l'envoi d'argent" dans les actions rapides
- Dialogue de demande avec validation
- Notifications améliorées avec nom, prénom, montant et message
- Boutons "Accepter" et "Refuser" dans les notifications
- Messages de confirmation améliorés

### Stockage des données :
- Transactions stockées dans `localStorage` avec la clé `transactions_${userId}`
- Dépenses personnelles stockées dans `localStorage` avec la clé `personal_expenses_${userId}`
- Pour les transferts : 
  - Transaction de type "expense" créée (pour l'historique)
  - Dépense personnelle créée en catégorie "Autres" (pour les graphiques)
  - Le calcul des dépenses totales utilise seulement les dépenses personnelles (évite le double comptage)

## Validation

Le système valide :
- L'existence de l'utilisateur destinataire par email
- Le montant (doit être > 0)
- L'email (format valide)

## Messages d'erreur

- "Aucun utilisateur avec cet email" si l'email n'existe pas
- "Erreur lors du transfert" en cas d'erreur technique
- Messages de succès avec confirmation du montant et du destinataire 